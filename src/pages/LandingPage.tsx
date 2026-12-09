import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  BookOpen,
  Clock,
  Menu,
  MessageSquareText,
  Moon,
  Sun,
  Trophy,
  X,
} from 'lucide-react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { courseService } from '@/services/course.service';
import { tryoutService } from '@/services/tryout.service';
import { BrandMark } from '@/components/BrandMark';
import {
  getNotebookCardTone,
  HighlighterScribble,
  NotebookFlowerDoodle,
  NotebookLoopArrowDoodle,
  NotebookStarburstDoodle,
  SubjectScribbleBadge,
} from '@/components/NotebookDoodles';
import { Dialog, DialogOverlay, DialogPortal } from '@/components/ui/dialog';
import { cn } from '@/lib/cn';

type CatalogFilter = 'all' | 'courses' | 'tryouts';

const STUDY_STEPS = [
  {
    id: 'materi',
    category: 'UTBK-SNBT',
    title: 'Baca Catatan Konsep & Diagram Vektor',
    description:
      'Setiap bab merangkum penurunan konsep, rumus inti, diagram SVG yang jelas, dan video penjelasan sesuai mata pelajaran.',
  },
  {
    id: 'contoh',
    category: 'Matematika',
    title: 'Uji Pemahaman lewat Contoh Soal Terbimbing',
    description:
      'Sebelum pindah bab, pelajari bedah langkah penyelesaian soal beserta jebakan yang sering muncul di SNBT dan Ujian Mandiri.',
  },
  {
    id: 'tryout',
    category: 'Sains',
    title: 'Simulasi Tryout CBT Sesuai Waktu Asli',
    description:
      'Latih kecepatan menjawab per subtes dengan penanda ragu-ragu, skor berbobot otomatis, dan pembahasan lengkap tiap nomor.',
  },
  {
    id: 'diskusi',
    category: 'OSN',
    title: 'Tanyakan Soal Sulit di Forum Q&A Pelajar',
    description:
      'Kaitkan pertanyaan langsung ke bab materi atau nomor soal tryout, pasang bounty koin belajar, dan pilih penjelasan terbaik.',
  },
] as const;

export function LandingPage() {
  const { isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [catalogFilter, setCatalogFilter] = useState<CatalogFilter>('all');

  const coursesQuery = useQuery({
    queryKey: ['landing', 'courses'],
    retry: false,
    queryFn: () => courseService.list({ limit: 6 }),
  });

  const tryoutsQuery = useQuery({
    queryKey: ['landing', 'tryouts'],
    retry: false,
    queryFn: () => tryoutService.listPackages({ limit: 4, isActive: true }),
  });

  const liveCourses = coursesQuery.data?.data ?? [];
  const liveTryouts = tryoutsQuery.data?.data ?? [];

  const catalogCards = useMemo(() => {
    const mappedCourses = liveCourses.map((c) => ({
      key: `course-${c.id}`,
      id: c.id,
      kind: 'course' as const,
      category: c.category,
      badge: c.category,
      accessLabel: c.isFree ? 'Gratis' : 'Pro',
      title: c.title,
      description: c.description,
      meta: `Kursus • ${c.level}`,
      href: `/courses/${c.slug}`,
      cta: 'Lihat Materi',
    }));

    const mappedTryouts = liveTryouts.map((t) => ({
      key: `tryout-${t.id}`,
      id: t.id + 100,
      kind: 'tryout' as const,
      category: 'Tryout CBT',
      badge: 'Tryout CBT',
      accessLabel: t.isFree ? 'Gratis' : 'Pro',
      title: t.title,
      description: t.description,
      meta: `${t.totalDurationMinutes} menit • Simulasi CBT`,
      href: `/tryouts/${t.id}`,
      cta: 'Detail Tryout',
    }));

    if (catalogFilter === 'courses') return mappedCourses.slice(0, 3);
    if (catalogFilter === 'tryouts') return mappedTryouts.slice(0, 3);
    return [...mappedCourses.slice(0, 2), ...mappedTryouts.slice(0, 1)];
  }, [catalogFilter, liveCourses, liveTryouts]);

  const previewFeaturedCourse = liveCourses[0] ?? {
    id: 1,
    slug: 'mastery-penalaran-umum-utbk-2026',
    category: 'UTBK-SNBT',
    title: 'Penalaran Umum (PU): Logika Deduktif & Kuantitatif',
    description:
      'Kuasai ekuivalensi implikasi, kontraposisi, silogisme, dan analisis deret bilangan SNBT.',
  };

  const previewLessonRows = useMemo(() => {
    if (liveCourses.length > 1 || liveTryouts.length > 0) {
      const items: Array<{
        key: string;
        title: string;
        meta: string;
        category: string;
        href: string;
      }> = [];
      if (liveCourses[1]) {
        items.push({
          key: `pv-c-${liveCourses[1].id}`,
          title: liveCourses[1].title,
          meta: `${liveCourses[1].category} • Modul Terstruktur`,
          category: liveCourses[1].category,
          href: `/courses/${liveCourses[1].slug}`,
        });
      }
      if (liveTryouts[0]) {
        items.push({
          key: `pv-t-${liveTryouts[0].id}`,
          title: liveTryouts[0].title,
          meta: `${liveTryouts[0].totalDurationMinutes} menit • Simulasi CBT`,
          category: 'UTBK-SNBT',
          href: `/tryouts/${liveTryouts[0].id}`,
        });
      }
      if (items.length >= 2) return items.slice(0, 2);
    }

    return [
      {
        key: 'pv-default-1',
        title: 'Literasi Bahasa Indonesia: Wacana Ilmiah & Evaluasi Argumen',
        meta: 'UTBK-SNBT • Catatan & Contoh Soal',
        category: 'UTBK-SNBT',
        href: '/learn?tab=courses',
      },
      {
        key: 'pv-default-2',
        title: 'Matematika Tingkat Lanjut: Limit, Turunan & Integral',
        meta: 'Matematika • Diagram & Pembahasan',
        category: 'Matematika',
        href: '/learn?tab=courses',
      },
    ];
  }, [liveCourses, liveTryouts]);

  const isCatalogLoading =
    catalogFilter === 'courses'
      ? coursesQuery.isLoading
      : catalogFilter === 'tryouts'
        ? tryoutsQuery.isLoading
        : coursesQuery.isLoading || tryoutsQuery.isLoading;

  const isCatalogError =
    catalogFilter === 'courses'
      ? coursesQuery.isError
      : catalogFilter === 'tryouts'
        ? tryoutsQuery.isError
        : coursesQuery.isError && tryoutsQuery.isError;

  const retryCatalog = () => {
    void coursesQuery.refetch();
    void tryoutsQuery.refetch();
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#landing-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-xl focus:bg-primary focus:px-4 focus:py-2.5 focus:text-xs focus:font-semibold focus:text-primary-foreground focus:outline-none focus:ring-2 focus:ring-ring"
      >
        Langsung ke konten utama
      </a>

      {/* Top Navigation Bar: No guest "Buka Dashboard" button */}
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center gap-2.5 rounded-xl px-1 text-base font-extrabold tracking-tight text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <BrandMark size={26} />
            <span className="font-display">BelajarKita</span>
          </Link>

          <nav
            aria-label="Navigasi beranda"
            className="hidden items-center gap-1 md:flex"
          >
            <a
              href="#kurikulum"
              className="inline-flex min-h-[40px] items-center rounded-xl px-3.5 text-[13.5px] font-medium text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Kurikulum
            </a>
            <a
              href="#cara-belajar"
              className="inline-flex min-h-[40px] items-center rounded-xl px-3.5 text-[13.5px] font-medium text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Alur Belajar
            </a>
            <Link
              to="/learn?tab=courses"
              className="inline-flex min-h-[40px] items-center rounded-xl px-3.5 text-[13.5px] font-medium text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Katalog Materi
            </Link>
            <Link
              to="/learn?tab=tryouts"
              className="inline-flex min-h-[40px] items-center rounded-xl px-3.5 text-[13.5px] font-medium text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Tryout CBT
            </Link>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === 'light'
                  ? 'Aktifkan mode gelap'
                  : 'Aktifkan mode terang'
              }
              title={theme === 'light' ? 'Mode Gelap' : 'Mode Terang'}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {theme === 'light' ? (
                <Moon className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Sun className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="hidden h-11 shrink-0 items-center justify-center rounded-xl bg-[#000000] px-4 text-[13.5px] font-bold text-white transition-colors duration-150 hover:bg-[#252730] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-[#A0FF83] dark:text-[#000000] dark:hover:bg-[#8DF56E] sm:inline-flex"
              >
                Ruang Belajarku
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden h-11 shrink-0 items-center justify-center rounded-xl border border-border bg-card px-4 text-[13.5px] font-semibold text-foreground transition-colors duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:inline-flex"
                >
                  Masuk
                </Link>
                <Link
                  to="/register"
                  className="hidden h-11 shrink-0 items-center justify-center rounded-xl bg-[#8044FF] px-4 text-[13.5px] font-bold text-white transition-colors duration-150 hover:bg-[#6044FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:inline-flex"
                >
                  Daftar Gratis
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Buka menu navigasi"
              aria-expanded={mobileNavOpen}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-[13px] font-semibold text-foreground transition-colors duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
              <span>Menu</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Sheet */}
      <Dialog open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <DialogPortal>
          <DialogOverlay className="md:hidden" />
          <DialogPrimitive.Content className="fixed inset-x-3 top-3 z-50 rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-lg outline-none md:hidden">
            <DialogPrimitive.Title className="sr-only">
              Menu navigasi BelajarKita
            </DialogPrimitive.Title>
            <DialogPrimitive.Description className="sr-only">
              Navigasi halaman utama BelajarKita
            </DialogPrimitive.Description>

            <div className="flex items-center justify-between border-b border-border pb-3">
              <span className="inline-flex items-center gap-2 font-display text-sm font-extrabold text-foreground">
                <BrandMark size={22} />
                BelajarKita
              </span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Tutup menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Menu mobile" className="mt-3 flex flex-col gap-1">
              <a
                href="#kurikulum"
                onClick={() => setMobileNavOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium text-foreground hover:bg-muted"
              >
                Kurikulum SMA &amp; SNBT
              </a>
              <a
                href="#cara-belajar"
                onClick={() => setMobileNavOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium text-foreground hover:bg-muted"
              >
                Alur Belajar
              </a>
              <Link
                to="/learn?tab=courses"
                onClick={() => setMobileNavOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium text-foreground hover:bg-muted"
              >
                Katalog Materi
              </Link>
              <Link
                to="/learn?tab=tryouts"
                onClick={() => setMobileNavOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium text-foreground hover:bg-muted"
              >
                Simulasi Tryout CBT
              </Link>
            </nav>

            <div className="mt-4 grid grid-cols-1 gap-2 border-t border-border pt-4">
              {isAuthenticated ? (
                <Link
                  to="/dashboard"
                  onClick={() => setMobileNavOpen(false)}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-xl bg-[#000000] px-4 text-sm font-bold text-white dark:bg-[#A0FF83] dark:text-[#000000]"
                >
                  Masuk ke Ruang Belajarku
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileNavOpen(false)}
                    className="inline-flex min-h-[46px] items-center justify-center rounded-xl border border-border bg-card px-4 text-sm font-semibold text-foreground hover:bg-muted"
                  >
                    Masuk Akun
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileNavOpen(false)}
                    className="inline-flex min-h-[46px] items-center justify-center rounded-xl bg-[#8044FF] px-4 text-sm font-bold text-white hover:bg-[#6044FF]"
                  >
                    Mulai Belajar Gratis
                  </Link>
                </>
              )}
            </div>
          </DialogPrimitive.Content>
        </DialogPortal>
      </Dialog>

      <main id="landing-main" tabIndex={-1} className="focus:outline-none">
        {/* SECTION 1: Ronas IT Student Notebook Hero (1:1 Mobile Poster, Dual-Panel on Desktop) */}
        <section className="mx-auto max-w-[1220px] px-3 pt-3 sm:px-6 sm:pt-6">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
            {/* Left Electric Violet Poster Stage (matches left phone of BelajarKitaTheme.png on mobile) */}
            <div className="relative flex flex-col justify-between overflow-hidden rounded-[28px] bg-[#8044FF] px-6 pt-10 pb-7 text-white sm:px-10 sm:pt-12 sm:pb-9 lg:col-span-7">
              <div className="relative z-10">
                {/* Interactive tilted subject sticker 1 (R-09 & R-26 real filter link) */}
                <div className="mb-1 flex justify-center sm:justify-start sm:pl-28">
                  <Link
                    to="/learn?tab=courses&category=UTBK-SNBT"
                    className="inline-flex min-h-[36px] rotate-[16deg] items-center rounded-full bg-[#A0FF83] px-4 py-1 text-xs font-extrabold text-[#000000] shadow-xs transition-transform duration-150 ease-[var(--ease-ui)] hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    UTBK-SNBT
                  </Link>
                </div>

                <h1 className="font-display text-[clamp(2.65rem,11vw,4.35rem)] font-extrabold leading-[1.03] tracking-[-0.04em] text-white">
                  <span className="flex items-center justify-between gap-2">
                    <span>Belajar,</span>
                    <NotebookFlowerDoodle className="h-16 w-16 sm:h-20 sm:w-20 -mt-2" />
                  </span>

                  <span className="relative inline-flex flex-wrap items-center gap-x-3">
                    <span>paham,</span>
                    <Link
                      to="/learn?tab=courses&category=Matematika"
                      className="inline-flex min-h-[34px] -rotate-[18deg] items-center rounded-full border border-white/30 bg-[#5C00CC] px-3.5 py-1 font-sans text-xs font-bold tracking-normal text-white transition-transform duration-150 ease-[var(--ease-ui)] hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      Matematika
                    </Link>
                  </span>

                  {/* Crisp White Highlighter Strip matching "achieve." in BelajarKitaTheme.png */}
                  <span className="mt-1.5 block">
                    <span className="inline-block rounded-[6px] bg-white px-3 pt-0.5 pb-1.5 text-[#000000]">
                      lolos PTN.
                    </span>
                  </span>

                  <span className="mt-2 flex items-center gap-3">
                    <NotebookStarburstDoodle className="h-13 w-13 sm:h-15 sm:w-15 shrink-0" />
                    <span>Ambil</span>
                  </span>

                  <span className="relative flex flex-wrap items-center gap-x-3">
                    <span>langkah</span>
                    <Link
                      to="/learn?tab=tryouts"
                      className="inline-flex min-h-[34px] rotate-[14deg] items-center rounded-full bg-[#000000] px-3.5 py-1 font-sans text-xs font-bold tracking-normal text-white transition-transform duration-150 ease-[var(--ease-ui)] hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      Tryout CBT
                    </Link>
                  </span>

                  <span className="relative flex flex-wrap items-center gap-x-3">
                    <span>pertama</span>
                    <Link
                      to="/learn?tab=courses&category=Sains"
                      className="inline-flex min-h-[34px] -rotate-[22deg] items-center rounded-full bg-[#A0FF83] px-3.5 py-1 font-sans text-xs font-extrabold tracking-normal text-[#000000] transition-transform duration-150 ease-[var(--ease-ui)] hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      Sains &amp; OSN
                    </Link>
                  </span>

                  <span className="block">di sini.</span>
                </h1>
              </div>

              <div className="relative z-10 mt-6">
                <div className="mb-2 flex items-end justify-between gap-4">
                  <p className="max-w-md text-[13.5px] leading-relaxed text-white/90 sm:text-sm">
                    Catatan konsep SMA, 7 subtes resmi UTBK-SNBT, Ujian Mandiri, dan latihan soal OSN lengkap dengan diagram serta pembahasan.
                  </p>
                  <NotebookLoopArrowDoodle className="h-14 w-14 shrink-0" />
                </div>

                {isAuthenticated ? (
                  <Link
                    to="/dashboard"
                    className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-white px-6 font-display text-[15px] font-extrabold text-[#000000] transition-colors duration-150 ease-[var(--ease-ui)] hover:bg-[#F4F5F7] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <span>Lanjut ke Ruang Belajarku</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                ) : (
                  <div className="space-y-2.5">
                    <Link
                      to="/register"
                      className="flex min-h-[54px] w-full items-center justify-center rounded-2xl bg-white px-6 font-display text-[15px] font-extrabold text-[#000000] transition-colors duration-150 ease-[var(--ease-ui)] hover:bg-[#F4F5F7] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      Mulai Belajar Gratis
                    </Link>
                    <p className="text-center text-xs text-white/90">
                      Sudah punya akun pelajar?{' '}
                      <Link
                        to="/login"
                        className="font-bold text-[#A0FF83] underline underline-offset-4 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-xs"
                      >
                        Masuk di sini
                      </Link>
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Right Interactive Notebook Sheet Preview (mirrors right phone of BelajarKitaTheme.png) */}
            <aside
              aria-label="Pratinjau lembar belajar siswa"
              className="flex flex-col justify-between rounded-[28px] border border-border bg-card p-6 sm:p-8 lg:col-span-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <h2 className="font-display text-2xl font-extrabold tracking-tight text-foreground">
                      Kursus Populer
                    </h2>
                    <HighlighterScribble className="w-24 sm:w-28" />
                  </div>
                </div>

                {/* Subject Filter Pills matching Ronas IT solid black + soft grey */}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Link
                    to="/learn?tab=courses"
                    className="inline-flex min-h-[38px] items-center rounded-full bg-[#000000] px-4 text-xs font-bold text-white dark:bg-white dark:text-[#000000]"
                  >
                    Semua
                  </Link>
                  <Link
                    to="/learn?tab=courses&category=UTBK-SNBT"
                    className="inline-flex min-h-[38px] items-center rounded-full bg-muted px-4 text-xs font-semibold text-foreground transition-colors duration-150 hover:bg-border/60"
                  >
                    UTBK-SNBT
                  </Link>
                  <Link
                    to="/learn?tab=courses&category=Matematika"
                    className="inline-flex min-h-[38px] items-center rounded-full bg-muted px-4 text-xs font-semibold text-foreground transition-colors duration-150 hover:bg-border/60"
                  >
                    Matematika
                  </Link>
                  <Link
                    to="/learn?tab=courses&category=Sains"
                    className="inline-flex min-h-[38px] items-center rounded-full bg-muted px-4 text-xs font-semibold text-foreground transition-colors duration-150 hover:bg-border/60"
                  >
                    Sains
                  </Link>
                </div>

                {/* Solid Mint Featured Course Card matching "UX as Art" card */}
                <Link
                  to={`/courses/${previewFeaturedCourse.slug}`}
                  className="mt-5 block rounded-[22px] bg-[#A0FF83] p-5 text-[#000000] transition-transform duration-150 ease-[var(--ease-ui)] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="inline-flex rounded-full bg-[#8044FF] px-3.5 py-1 text-xs font-bold text-white">
                    {previewFeaturedCourse.category}
                  </span>
                  <h3 className="mt-5 font-display text-lg font-extrabold leading-snug text-[#000000]">
                    {previewFeaturedCourse.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-[#000000]/85">
                    {previewFeaturedCourse.description}
                  </p>
                </Link>
              </div>

              {/* "Materi & Latihan" list rows matching "My lessons" */}
              <div className="mt-6">
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-display text-base font-extrabold text-foreground">
                    Materi &amp; Simulasi
                  </span>
                  <Link
                    to="/learn"
                    className="inline-flex min-h-[36px] items-center text-xs font-semibold text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md px-1"
                  >
                    Lihat semua
                  </Link>
                </div>

                <div className="space-y-2.5">
                  {previewLessonRows.map((row, idx) => (
                    <Link
                      key={row.key}
                      to={row.href}
                      className="flex items-center gap-3.5 rounded-2xl bg-muted p-3.5 transition-colors duration-150 hover:bg-border/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <SubjectScribbleBadge
                        category={row.category}
                        seed={idx}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-[13.5px] font-bold leading-snug text-foreground">
                          {row.title}
                        </p>
                        <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                          {row.meta}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </section>

        {/* SECTION 2: Live Curriculum Showcase (Solid Highlighter Cards, Real API Data Only) */}
        <section
          id="kurikulum"
          className="mx-auto max-w-[1200px] px-4 pt-14 pb-8 sm:px-6 sm:pt-20"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                  Materi SMA, SNBT &amp; OSN Siap Dipelajari
                </h2>
                <HighlighterScribble className="w-28" />
              </div>
              <p className="mt-1.5 max-w-xl text-sm text-muted-foreground">
                Pilih bab konsep atau paket simulasi CBT langsung dari kurikulum aktif BelajarKita.
              </p>
            </div>

            <div
              role="group"
              aria-label="Filter kurikulum beranda"
              className="flex flex-wrap items-center gap-2"
            >
              {(
                [
                  { id: 'all', label: 'Semua' },
                  { id: 'courses', label: 'Kursus Materi' },
                  { id: 'tryouts', label: 'Tryout CBT' },
                ] as const
              ).map((tab) => {
                const active = catalogFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCatalogFilter(tab.id)}
                    className={cn(
                      'min-h-[42px] rounded-full px-4 text-xs font-bold transition-colors duration-150 ease-[var(--ease-ui)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      active
                        ? 'bg-[#000000] text-white dark:bg-white dark:text-[#000000]'
                        : 'bg-muted text-foreground hover:bg-border/60',
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-7">
            {isCatalogLoading ? (
              <div
                aria-label="Memuat daftar kurikulum…"
                className="grid grid-cols-1 gap-5 md:grid-cols-3"
              >
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    aria-hidden="true"
                    className="h-60 rounded-[24px] border border-border bg-muted/60 p-6"
                  />
                ))}
              </div>
            ) : isCatalogError ? (
              <div
                role="alert"
                className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-border bg-card px-6 py-8 text-center sm:flex-row sm:text-left"
              >
                <div>
                  <h3 className="font-display text-sm font-bold text-foreground">
                    Kurikulum belum dapat dimuat dari server
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Pastikan layanan backend BelajarKita aktif lalu tekan tombol muat ulang, atau buka katalog materi.
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={retryCatalog}
                    className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-border bg-card px-4 text-xs font-bold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Muat Ulang
                  </button>
                  <Link
                    to="/learn"
                    className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Buka Katalog Materi
                  </Link>
                </div>
              </div>
            ) : catalogCards.length === 0 ? (
              <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-dashed border-border bg-card px-6 py-8 text-center sm:flex-row sm:text-left">
                <div>
                  <h3 className="font-display text-sm font-bold text-foreground">
                    Belum ada materi pada filter ini
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Ubah filter kategori di atas atau daftar akun gratis untuk mulai menyimpan progres belajarmu.
                  </p>
                </div>
                <Link
                  to={isAuthenticated ? '/dashboard' : '/register'}
                  className="inline-flex min-h-[42px] shrink-0 items-center justify-center rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {isAuthenticated ? 'Ke Ruang Belajarku' : 'Daftar Akun Gratis'}
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {catalogCards.map((card, idx) => {
                  const tone = getNotebookCardTone(idx);
                  return (
                    <article
                      key={card.key}
                      className={cn(
                        'flex min-h-[246px] flex-col justify-between rounded-[24px] p-6 transition-transform duration-150 ease-[var(--ease-ui)] hover:-translate-y-0.5',
                        tone.bgClass,
                      )}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={cn(
                              'inline-flex rounded-full px-3.5 py-1 text-xs font-bold',
                              tone.pillClass,
                            )}
                          >
                            {card.badge}
                          </span>
                          <span className="rounded-full bg-[#000000]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#000000]">
                            {card.accessLabel}
                          </span>
                        </div>

                        <h3 className="mt-5 line-clamp-2 font-display text-lg font-extrabold leading-snug text-[#000000]">
                          {card.title}
                        </h3>
                        <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-[#000000]/85">
                          {card.description}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between gap-2 border-t border-[#111216]/15 pt-3.5">
                        <span className="truncate text-xs font-semibold text-[#000000]/80 tabular-nums">
                          {card.meta}
                        </span>
                        <Link
                          to={card.href}
                          className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl bg-[#000000] px-3.5 text-xs font-bold text-white transition-colors duration-150 hover:bg-[#272935] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111216]"
                        >
                          <span>{card.cta}</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* SECTION 3: Asymmetric Editorial Study Flow (RHYTHM 3 break from cards) */}
        <section
          id="cara-belajar"
          className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-18"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-[26px] border-2 border-[#111216] bg-[#E9D5FF] dark:border-border">
                <img
                  src="/images/landing-milestone-student.jpg"
                  alt="Siswa membaca buku catatan dan mengerjakan latihan soal di tablet"
                  width={640}
                  height={853}
                  loading="lazy"
                  className="max-h-[430px] min-h-[300px] w-full object-cover object-top"
                />
                <div className="flex items-center justify-between gap-3 bg-[#000000] px-5 py-4 text-white">
                  <div>
                    <p className="font-display text-sm font-bold">
                      Dirancang seperti buku catatan kelas
                    </p>
                    <p className="mt-0.5 text-xs text-white/75">
                      Fokus pada konsep, latihan terukur, dan evaluasi skor nyata.
                    </p>
                  </div>
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#A0FF83] text-[#000000]">
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                Satu Ruang Belajar dari Pemahaman Konsep sampai Evaluasi CBT
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                Tidak perlu berpindah antara catatan rumus, latihan soal berwaktu, dan diskusi pembahasan bersama teman belajar.
              </p>

              <div className="mt-6 space-y-3">
                {STUDY_STEPS.map((step, index) => (
                  <div
                    key={step.id}
                    className="flex items-start gap-4 rounded-2xl bg-muted p-4 sm:p-5"
                  >
                    <SubjectScribbleBadge
                      category={step.category}
                      seed={index}
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-[15px] font-extrabold text-foreground">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                {isAuthenticated ? (
                  <Link
                    to="/dashboard"
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#000000] px-5 text-sm font-bold text-white transition-colors duration-150 hover:bg-[#252730] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-[#A0FF83] dark:text-[#000000]"
                  >
                    <span>Buka Ruang Belajarku</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#8044FF] px-5 text-sm font-bold text-white transition-colors duration-150 hover:bg-[#6044FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span>Buat Akun Pelajar Gratis</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to="/learn?tab=courses"
                      className="inline-flex min-h-[46px] items-center justify-center rounded-xl border border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Intip Silabus Materi
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: Focused Student CTA Banner & Honest Single-Row Footer */}
        <section className="mx-auto max-w-[1220px] px-3 pt-4 pb-10 sm:px-6 sm:pb-14">
          <div className="rounded-[28px] bg-[#000000] px-6 py-11 text-white sm:px-12 sm:py-14">
            <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <span className="inline-flex rounded-full bg-[#A0FF83] px-3.5 py-1 text-xs font-extrabold text-[#000000]">
                  Persiapan SMA, UTBK-SNBT &amp; OSN
                </span>
                <h2 className="mt-4 font-display text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
                  Simpan Progres Bab dan Riwayat Skor Tryout di Akunmu
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-white/80">
                  Daftar gratis untuk menandai bab selesai, mengerjakan simulasi CBT berwaktu, dan berdiskusi soal di forum pelajar.
                </p>
              </div>

              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                {isAuthenticated ? (
                  <Link
                    to="/dashboard"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#A0FF83] px-6 font-display text-sm font-extrabold text-[#000000] transition-colors duration-150 hover:bg-[#8DF56E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <span>Masuk ke Ruang Belajarku</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-[#A0FF83] px-6 font-display text-sm font-extrabold text-[#000000] transition-colors duration-150 hover:bg-[#8DF56E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      Daftar Akun Gratis
                    </Link>
                    <Link
                      to="/login"
                      className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-white/25 bg-white/10 px-6 text-sm font-semibold text-white transition-colors duration-150 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      Masuk Akun
                    </Link>
                  </>
                )}
              </div>
            </div>

            <div className="mt-9 grid grid-cols-1 gap-3 border-t border-white/15 pt-7 text-xs text-white/80 sm:grid-cols-3">
              <div className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-[#A0FF83]" aria-hidden="true" />
                <span>Timer subtes CBT dengan autosave jawaban</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Trophy className="h-4 w-4 text-[#E9D5FF]" aria-hidden="true" />
                <span>Papan peringkat dan pembahasan tiap butir soal</span>
              </div>
              <div className="flex items-center gap-2.5">
                <MessageSquareText
                  className="h-4 w-4 text-[#F472B6]"
                  aria-hidden="true"
                />
                <span>Forum Q&amp;A terhubung ke bab dan nomor soal</span>
              </div>
            </div>

            <footer className="mt-9 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-white/75 sm:flex-row">
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-md px-1 font-display text-sm font-extrabold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <BrandMark size={20} />
                <span>BelajarKita</span>
              </Link>

              <nav
                aria-label="Tautan footer"
                className="flex flex-wrap items-center justify-center gap-5"
              >
                <Link
                  to="/learn?tab=courses"
                  className="rounded-xs hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  Katalog Kursus
                </Link>
                <Link
                  to="/learn?tab=tryouts"
                  className="rounded-xs hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  Tryout CBT
                </Link>
                <Link
                  to="/community"
                  className="rounded-xs hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  Forum Pelajar
                </Link>
                {!isAuthenticated && (
                  <>
                    <Link
                      to="/login"
                      className="rounded-xs hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      Masuk
                    </Link>
                    <Link
                      to="/register"
                      className="rounded-xs hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      Daftar
                    </Link>
                  </>
                )}
              </nav>

              <span>© 2026 BelajarKita</span>
            </footer>
          </div>
        </section>
      </main>
    </div>
  );
}
