import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQueries, useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Menu,
  Plus,
  Search,
  SearchX,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useUi } from '@/contexts/UiContext';
import { courseService } from '@/services/course.service';
import { attemptService, tryoutService } from '@/services/tryout.service';
import { getAvatarUrl } from '@/lib/format';
import { cn } from '@/lib/cn';
import { AppShell } from '@/components/AppShell';
import { NotificationBell } from '@/components/NotificationBell';
import {
  getNotebookCardTone,
  HighlighterScribble,
  SubjectScribbleBadge,
} from '@/components/NotebookDoodles';
import {
  Button,
  EmptyState,
  Input,
  QueryErrorState,
} from '@/components/ui/Primitives';

const SUBJECT_FILTERS = [
  { id: 'ALL', label: 'Semua' },
  { id: 'UTBK-SNBT', label: 'UTBK-SNBT' },
  { id: 'Matematika', label: 'Matematika' },
  { id: 'Sains', label: 'Sains' },
  { id: 'Bahasa Inggris', label: 'Bahasa Inggris' },
  { id: 'Sosial & Ekonomi', label: 'Ekonomi' },
  { id: 'OSN', label: 'OSN' },
] as const;

/**
 * Protected Personal Student Home (`/dashboard`):
 * Modeled 1:1 on mobile after the "My courses" screen in Ronas IT Dribbble #26100673,
 * expanding cleanly to a multi-column Student Notebook workspace on desktop.
 */
export function ExplorerPage() {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { openCreateDiscussion, setMobileMenuOpen } = useUi();

  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');

  const coursesQuery = useQuery({
    queryKey: ['student-home', 'courses'],
    queryFn: () => courseService.list({ limit: 30 }),
  });

  const tryoutsQuery = useQuery({
    queryKey: ['student-home', 'tryouts'],
    queryFn: () => tryoutService.listPackages({ limit: 12, isActive: true }),
  });

  const attemptsQuery = useQuery({
    queryKey: ['student-home', 'my-attempts'],
    queryFn: () => attemptService.myAttempts({ page: 1, limit: 8 }),
    enabled: isAuthenticated,
  });

  const allCourses = coursesQuery.data?.data ?? [];
  const allTryouts = tryoutsQuery.data?.data ?? [];
  const myAttempts = attemptsQuery.data?.data ?? [];

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allCourses.filter((course) => {
      const matchCategory =
        selectedCategory === 'ALL' ||
        course.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchSearch =
        !q ||
        course.title.toLowerCase().includes(q) ||
        course.description.toLowerCase().includes(q) ||
        course.category.toLowerCase().includes(q);
      return matchCategory && matchSearch;
    });
  }, [allCourses, selectedCategory, search]);

  const featuredCourses = useMemo(
    () => filteredCourses.slice(0, 6),
    [filteredCourses],
  );

  // Fetch real per-course completion % for the top featured cards
  const progressQueries = useQueries({
    queries: featuredCourses.map((course) => ({
      queryKey: ['course-progress', course.id],
      queryFn: () => courseService.getCourseProgress(course.id),
      enabled: isAuthenticated && featuredCourses.length > 0,
      staleTime: 30_000,
    })),
  });

  const progressByCourseId = useMemo(() => {
    const map = new Map<
      number,
      { percentage: number; completedLessons: number; totalLessons: number }
    >();
    featuredCourses.forEach((c, idx) => {
      const data = progressQueries[idx]?.data;
      if (data) {
        map.set(c.id, {
          percentage: Math.round(data.percentage ?? 0),
          completedLessons: data.completedLessons ?? 0,
          totalLessons: data.totalLessons ?? 0,
        });
      }
    });
    return map;
  }, [featuredCourses, progressQueries]);

  // Build "Materi & Latihan" list rows (matching "My lessons" section in reference)
  const studyRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const remainingCourses =
      filteredCourses.length > 3
        ? filteredCourses.slice(2, 7)
        : filteredCourses;

    const courseRows = remainingCourses.map((c) => ({
      key: `lesson-course-${c.id}`,
      href: `/courses/${c.slug}`,
      title: c.title,
      category: c.category,
      subtitle: `${c.category} • ${c.isFree ? 'Materi Gratis' : 'Materi Pro'}`,
    }));

    const matchingTryouts = allTryouts
      .filter((t) => {
        if (
          selectedCategory !== 'ALL' &&
          selectedCategory !== 'UTBK-SNBT' &&
          selectedCategory !== 'OSN'
        ) {
          return Boolean(q && t.title.toLowerCase().includes(q));
        }
        return (
          !q ||
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q)
        );
      })
      .slice(0, 3)
      .map((t) => ({
        key: `lesson-tryout-${t.id}`,
        href: `/tryouts/${t.id}`,
        title: t.title,
        category: t.title.toLowerCase().includes('osn') ? 'OSN' : 'UTBK-SNBT',
        subtitle: `Simulasi CBT • ${t.totalDurationMinutes} menit`,
      }));

    return [...courseRows.slice(0, 3), ...matchingTryouts.slice(0, 3)];
  }, [filteredCourses, allTryouts, selectedCategory, search]);

  const studentName =
    user?.profile?.fullName || user?.username || 'Pelajar BelajarKita';

  const isLoading = coursesQuery.isLoading && tryoutsQuery.isLoading;
  const isError = coursesQuery.isError && tryoutsQuery.isError;

  const handleRetry = () => {
    void coursesQuery.refetch();
    void tryoutsQuery.refetch();
  };

  return (
    <AppShell
      title="Kursus Saya"
      hideMobileTopBar
      headerRight={
        <div className="flex items-center gap-2">
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Admin Studio</span>
            </Link>
          )}
          <Button
            variant="primary"
            size="sm"
            onClick={() => openCreateDiscussion()}
            className="rounded-xl bg-[#8044FF] hover:bg-[#6044FF]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tanya Soal</span>
          </Button>
        </div>
      }
    >
      <div className="mx-auto w-full max-w-[1160px] px-4 pt-5 pb-6 sm:px-6 lg:pt-7">
        {/* 1. Mobile Greeting & Search Row (1:1 with "Diana Hess + Search" in BelajarKitaTheme.png) */}
        <div className="mb-6 flex items-center justify-between gap-3 lg:hidden">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu samping"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F4F5FA] text-foreground transition-colors duration-150 hover:bg-border/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-muted"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            <Link
              to="/profile"
              className="flex min-w-0 items-center gap-2.5 rounded-full pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <img
                src={getAvatarUrl(user?.profile?.avatarUrl, studentName)}
                alt={studentName}
                width={40}
                height={40}
                className="h-10 w-10 shrink-0 rounded-full bg-[#F4F5FA] object-cover ring-1 ring-border"
              />
              <span className="truncate text-[15px] font-semibold text-foreground">
                {studentName}
              </span>
            </Link>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label={searchOpen ? 'Tutup pencarian' : 'Cari materi belajar'}
              aria-expanded={searchOpen}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#F4F5FA] text-foreground transition-colors duration-150 hover:bg-border/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-muted"
            >
              {searchOpen ? (
                <X className="h-4.5 w-4.5" aria-hidden="true" />
              ) : (
                <Search className="h-4.5 w-4.5" aria-hidden="true" />
              )}
            </button>
            <NotificationBell />
          </div>
        </div>

        {/* 2. Section Heading ("Kursus Saya" + Pink Highlighter Scribble) & Desktop Search */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <h1 className="font-display text-[28px] font-extrabold tracking-tight text-foreground sm:text-[34px]">
              Kursus Saya
            </h1>
            <HighlighterScribble className="w-28 sm:w-32" />
          </div>

          <div
            className={cn(
              'w-full sm:w-76',
              searchOpen ? 'block' : 'hidden lg:block',
            )}
          >
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari bab, subtes, atau tryout…"
                aria-label="Cari bab, subtes, atau tryout"
                className="h-11 rounded-full border-border bg-[#F4F5FA] pr-9 pl-10 text-[13.5px] dark:bg-muted"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Bersihkan kata kunci"
                  className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-border/60 hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 3. Horizontal Category Filter Pills (Solid #000000 active + #F4F5FA inactive) */}
        <div
          role="group"
          aria-label="Filter mata pelajaran"
          className="no-scrollbar -mx-4 mt-5 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
        >
          {SUBJECT_FILTERS.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(cat.id)}
                className={cn(
                  'inline-flex min-h-[42px] shrink-0 items-center justify-center rounded-full px-5 text-[13px] transition-colors duration-150 ease-[var(--ease-ui)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  active
                    ? 'bg-[#000000] font-bold text-white dark:bg-white dark:text-[#000000]'
                    : 'bg-[#F4F5FA] font-semibold text-foreground hover:bg-border/70 dark:bg-muted',
                )}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* 4. Data States & Featured Solid Highlighter Course Cards */}
        {isLoading ? (
          <div
            role="status"
            aria-live="polite"
            className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
          >
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                aria-hidden="true"
                className="h-60 rounded-[26px] bg-[#F4F5FA] dark:bg-muted"
              />
            ))}
            <span className="sr-only">Memuat daftar kursus siswa…</span>
          </div>
        ) : isError ? (
          <div className="mt-6">
            <QueryErrorState
              title="Belum dapat memuat ruang belajarmu"
              onRetry={handleRetry}
              isRetrying={coursesQuery.isFetching || tryoutsQuery.isFetching}
            />
          </div>
        ) : featuredCourses.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              icon={<SearchX className="h-5 w-5" aria-hidden="true" />}
              title="Materi tidak ditemukan pada filter ini"
              description="Coba pilih kategori Semua atau hapus kata kunci pencarian untuk menampilkan seluruh mata pelajaran."
              actionLabel="Tampilkan Semua Materi"
              onAction={() => {
                setSelectedCategory('ALL');
                setSearch('');
              }}
            />
          </div>
        ) : (
          <>
            {/* Mobile Horizontal Peek Carousel (1:1 with Ronas IT screen 2) -> Desktop 3-Column Grid */}
            <section aria-label="Kursus unggulan" className="mt-6">
              <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0">
                {featuredCourses.map((course, idx) => {
                  const tone = getNotebookCardTone(idx);
                  const prog = progressByCourseId.get(course.id);
                  const pct = prog?.percentage ?? 0;

                  return (
                    <Link
                      key={course.id}
                      to={`/courses/${course.slug}`}
                      className={cn(
                        'group flex min-h-[236px] w-[82vw] max-w-[330px] shrink-0 snap-start flex-col justify-between rounded-[26px] p-6 transition-transform duration-150 ease-[var(--ease-ui)] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:w-auto lg:max-w-none',
                        tone.bgClass,
                      )}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={cn(
                              'inline-flex rounded-full px-4 py-1 text-xs font-bold',
                              tone.pillClass,
                            )}
                          >
                            {course.category}
                          </span>
                          <span className="rounded-full bg-[#000000]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#000000]">
                            {course.isFree ? 'Gratis' : 'Pro'}
                          </span>
                        </div>

                        <h2 className="mt-6 line-clamp-2 font-display text-[19px] font-extrabold leading-[1.22] tracking-tight text-[#000000]">
                          {course.title}
                        </h2>
                        <p className="mt-2.5 line-clamp-3 text-[13px] leading-relaxed text-[#000000]/80">
                          {course.description}
                        </p>
                      </div>

                      <div className="mt-5 pt-2">
                        <div className="flex items-center justify-between text-xs font-bold text-[#000000]">
                          <span>
                            {prog && prog.totalLessons > 0
                              ? `${prog.completedLessons}/${prog.totalLessons} bab selesai`
                              : 'Mulai pelajari bab 1'}
                          </span>
                          <span className="tabular-nums">
                            {prog ? `${pct}%` : ''}
                          </span>
                        </div>
                        <div
                          aria-hidden="true"
                          className={cn(
                            'mt-2 h-2 w-full overflow-hidden rounded-full',
                            tone.trackClass,
                          )}
                        >
                          <div
                            className={cn(
                              'h-full rounded-full transition-[width] duration-200',
                              tone.fillClass,
                            )}
                            style={{ width: `${Math.max(pct, prog ? 6 : 0)}%` }}
                          />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>

            {/* 5. "Materi & Latihan" Section (1:1 with "My lessons" + "View all lessons" in reference) */}
            <section
              aria-label="Materi dan latihan"
              className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12"
            >
              <div className="lg:col-span-8">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <h2 className="font-display text-xl font-extrabold tracking-tight text-foreground">
                    Materi &amp; Simulasi
                  </h2>
                  <Link
                    to="/learn"
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-lg px-2 text-[13px] font-semibold text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span>Lihat semua</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>

                <div className="space-y-3">
                  {studyRows.map((row, idx) => (
                    <Link
                      key={row.key}
                      to={row.href}
                      className="flex items-center gap-4 rounded-[20px] bg-[#F4F5FA] p-4 transition-colors duration-150 ease-[var(--ease-ui)] hover:bg-border/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-[#171922] dark:hover:bg-[#222533]"
                    >
                      <SubjectScribbleBadge
                        category={row.category}
                        seed={idx}
                      />
                      <div className="min-w-0 flex-1">
                        <h3 className="line-clamp-2 font-display text-[14.5px] font-bold leading-snug text-foreground">
                          {row.title}
                        </h3>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {row.subtitle}
                        </p>
                      </div>
                      <ArrowRight
                        className="h-4 w-4 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                    </Link>
                  ))}
                </div>
              </div>

              {/* Right Column on Desktop: Recent Tryout Scores / Study Momentum (Real Data Only) */}
              <aside
                aria-label="Riwayat simulasi terbaru"
                className="lg:col-span-4"
              >
                <div className="mb-4 flex items-center justify-between gap-2">
                  <h2 className="font-display text-xl font-extrabold tracking-tight text-foreground">
                    Skor Tryout Terakhir
                  </h2>
                  <Link
                    to="/learn?tab=attempts"
                    className="inline-flex min-h-[38px] items-center rounded-lg px-2 text-[13px] font-semibold text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Riwayat
                  </Link>
                </div>

                {myAttempts.length === 0 ? (
                  <div className="rounded-[22px] bg-[#F4F5FA] p-5 dark:bg-[#171922]">
                    <p className="font-display text-sm font-bold text-foreground">
                      Belum ada attempt tryout
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      Uji pemahaman konsep dengan mengerjakan salah satu paket simulasi UTBK-SNBT atau OSN berwaktu.
                    </p>
                    <Link
                      to="/learn?tab=tryouts"
                      className="mt-4 inline-flex min-h-[40px] items-center justify-center rounded-xl bg-[#000000] px-4 text-xs font-bold text-white hover:bg-[#222530] dark:bg-[#A0FF83] dark:text-[#000000]"
                    >
                      Pilih Paket Tryout
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {myAttempts.slice(0, 4).map((att) => {
                      const targetHref =
                        att.status === 'ONGOING'
                          ? `/attempts/${att.id}/exam`
                          : `/attempts/${att.id}/review`;
                      return (
                        <Link
                          key={att.id}
                          to={targetHref}
                          className="flex items-center justify-between gap-3 rounded-[20px] bg-[#F4F5FA] p-4 transition-colors duration-150 hover:bg-border/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-[#171922] dark:hover:bg-[#222533]"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-display text-[13.5px] font-bold text-foreground">
                              {att.tryoutPackage?.title ??
                                `Paket Tryout #${att.packageId}`}
                            </p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {att.status === 'ONGOING'
                                ? 'Sedang dikerjakan • Lanjutkan'
                                : `Benar ${att.totalCorrect} • Pembahasan siap`}
                            </p>
                          </div>
                          <span className="shrink-0 rounded-full bg-[#000000] px-3 py-1 text-xs font-extrabold text-[#A0FF83] tabular-nums">
                            {att.status === 'ONGOING'
                              ? 'Lanjut'
                              : Math.round(att.totalScore)}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </aside>
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}
