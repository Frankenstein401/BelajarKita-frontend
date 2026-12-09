import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BookOpen,
  Clock,
  Eye,
  FileQuestion,
  Layers,
  Lock,
  Play,
  Plus,
  SearchX,
  Trophy,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { useUi } from '@/contexts/UiContext';
import { getErrorMessage } from '@/lib/api';
import { courseService } from '@/services/course.service';
import { attemptService, tryoutService } from '@/services/tryout.service';
import { formatDateTime, formatDurationSeconds, formatRelativeTime } from '@/lib/format';
import {
  MOCK_COURSES,
  MOCK_LEADERBOARDS,
  MOCK_PROGRAMS,
  MOCK_TRYOUT_PACKAGES,
} from '@/lib/mockFallback';
import { cn } from '@/lib/cn';
import { AppShell } from '@/components/AppShell';
import { WorkspaceTabs } from '@/components/WorkspaceTabs';
import { WorkspaceToolbar, type FilterChip } from '@/components/WorkspaceToolbar';
import { LearningCard, type LearningCardMetric } from '@/components/LearningCard';
import { buttonVariants } from '@/components/ui/button';
import {
  Badge,
  Button,
  EmptyState,
  Input,
  Modal,
  QueryErrorState,
  Select,
  SkeletonCard,
} from '@/components/ui/Primitives';

type LearnTab = 'courses' | 'tryouts' | 'programs' | 'attempts' | 'leaderboard';

interface LearnCardItem {
  id: number;
  kind: 'course' | 'tryout';
  href: string;
  title: string;
  thumbnailUrl?: string | null;
  topBadge: string;
  statusBadge?: string | null;
  primaryMetric: LearningCardMetric;
  secondaryMetric: LearningCardMetric;
  tags: string[];
  updatedAt: string;
  metaText: string;
}

export function LearnHubPage() {
  const { isAuthenticated, isAdmin } = useAuth();
  const toast = useToast();
  const { openCreateDiscussion } = useUi();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = (searchParams.get('tab') as LearnTab) || 'courses';
  const programParam = searchParams.get('program');
  const categoryParam = searchParams.get('category') ?? '';
  const [activeTab, setActiveTab] = useState<LearnTab>(
    ['courses', 'tryouts', 'programs', 'attempts', 'leaderboard'].includes(initialTab)
      ? initialTab
      : 'courses',
  );

  useEffect(() => {
    const t = searchParams.get('tab') as LearnTab | null;
    if (
      t &&
      ['courses', 'tryouts', 'programs', 'attempts', 'leaderboard'].includes(t)
    ) {
      setActiveTab(t);
    }
    const cat = searchParams.get('category');
    if (cat !== null) {
      setCategoryFilter(cat);
    }
  }, [searchParams]);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState(categoryParam);
  const [levelFilter, setLevelFilter] = useState('');
  const [freeFilter, setFreeFilter] = useState<boolean | null>(null);
  const [programIdFilter, setProgramIdFilter] = useState<number | null>(
    programParam ? Number(programParam) : null,
  );
  const [sortBy, setSortBy] = useState<'newest' | 'title'>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedLeaderboardPkgId, setSelectedLeaderboardPkgId] = useState<
    number | null
  >(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: number;
    kind: 'course' | 'tryout';
    title: string;
  } | null>(null);

  useEffect(() => {
    setProgramIdFilter(programParam ? Number(programParam) : null);
  }, [programParam]);

  const changeTab = (tab: LearnTab) => {
    setActiveTab(tab);
    const next = new URLSearchParams(searchParams);
    next.set('tab', tab);
    setSearchParams(next, { replace: true });
  };

  const coursesQuery = useQuery({
    queryKey: ['courses', 'hub', search, categoryFilter, levelFilter, freeFilter],
    queryFn: () =>
      courseService.list({
        limit: 50,
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(categoryFilter ? { category: categoryFilter } : {}),
        ...(levelFilter ? { level: levelFilter } : {}),
        ...(freeFilter !== null ? { isFree: freeFilter } : {}),
      }),
  });

  const programsQuery = useQuery({
    queryKey: ['tryout-programs', 'hub'],
    queryFn: () => tryoutService.listPrograms({ page: 1, limit: 50 }),
  });

  const packagesQuery = useQuery({
    queryKey: ['tryout-packages', 'hub', programIdFilter, freeFilter],
    queryFn: () =>
      tryoutService.listPackages({
        limit: 50,
        isActive: true,
        ...(programIdFilter ? { programId: programIdFilter } : {}),
        ...(freeFilter !== null ? { isFree: freeFilter } : {}),
      }),
  });

  const attemptsQuery = useQuery({
    queryKey: ['attempts', 'my-attempts'],
    queryFn: () => attemptService.myAttempts({ page: 1, limit: 50 }),
    enabled: isAuthenticated && !previewMode,
  });

  const deleteMutation = useMutation({
    mutationFn: async (target: { id: number; kind: 'course' | 'tryout' }) => {
      if (target.kind === 'course') {
        await courseService.remove(target.id);
      } else {
        await tryoutService.removePackage(target.id);
      }
    },
    onSuccess: () => {
      toast.success('Konten dihapus');
      setDeleteTarget(null);
      void queryClient.invalidateQueries({ queryKey: ['courses'] });
      void queryClient.invalidateQueries({ queryKey: ['tryout-packages'] });
      void queryClient.invalidateQueries({ queryKey: ['explorer'] });
    },
    onError: (err) => {
      toast.error('Gagal menghapus konten', getErrorMessage(err));
    },
  });

  const courses = useMemo(() => {
    if (!previewMode) return coursesQuery.data?.data ?? [];
    const q = search.trim().toLowerCase();
    const catQ = categoryFilter.trim().toLowerCase();
    const lvlQ = levelFilter.trim().toLowerCase();
    return MOCK_COURSES.filter((c) => {
      const matchSearch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q);
      const matchCat = !catQ || c.category.toLowerCase().includes(catQ);
      const matchLvl = !lvlQ || c.level.toLowerCase().includes(lvlQ);
      const matchFree = freeFilter === null || c.isFree === freeFilter;
      return matchSearch && matchCat && matchLvl && matchFree;
    });
  }, [
    previewMode,
    coursesQuery.data,
    search,
    categoryFilter,
    levelFilter,
    freeFilter,
  ]);

  const programs = useMemo(
    () => (previewMode ? MOCK_PROGRAMS : (programsQuery.data?.data ?? [])),
    [previewMode, programsQuery.data],
  );

  const packages = useMemo(() => {
    if (!previewMode) return packagesQuery.data?.data ?? [];
    return MOCK_TRYOUT_PACKAGES.filter((p) => {
      const matchProgram = !programIdFilter || p.programId === programIdFilter;
      const matchFree = freeFilter === null || p.isFree === freeFilter;
      return p.isActive && matchProgram && matchFree;
    });
  }, [previewMode, packagesQuery.data, programIdFilter, freeFilter]);

  const attempts = useMemo(
    () =>
      isAuthenticated && !previewMode ? (attemptsQuery.data?.data ?? []) : [],
    [isAuthenticated, previewMode, attemptsQuery.data],
  );

  // Fetch per-course completion progress for visible live courses (authenticated only)
  const courseProgressQueries = useQueries({
    queries: courses.slice(0, 18).map((c) => ({
      queryKey: ['course-progress', c.id],
      queryFn: () => courseService.getCourseProgress(c.id),
      staleTime: 30_000,
      enabled: isAuthenticated && !previewMode && Boolean(c.id),
    })),
  });

  const courseProgressMap = useMemo(() => {
    const map = new Map<
      number,
      { percentage: number; completedLessons: number; totalLessons: number }
    >();
    courses.slice(0, 18).forEach((c, idx) => {
      const q = courseProgressQueries[idx];
      if (q?.data) {
        map.set(c.id, q.data);
      }
    });
    return map;
  }, [courses, courseProgressQueries]);

  // Latest attempt summary per tryout package
  const packageAttemptMap = useMemo(() => {
    const map = new Map<
      number,
      { accuracy: number | null; completion: number | null; status: string }
    >();
    for (const att of attempts) {
      if (map.has(att.packageId)) continue;
      const totalAns = att.totalCorrect + att.totalWrong;
      const accuracy =
        att.status !== 'ONGOING' && totalAns > 0
          ? Math.round((att.totalCorrect / totalAns) * 100)
          : null;
      const completion = att.status === 'ONGOING' ? 50 : 100;
      map.set(att.packageId, { accuracy, completion, status: att.status });
    }
    return map;
  }, [attempts]);

  const effectiveLeaderboardPkgId =
    selectedLeaderboardPkgId ?? packages[0]?.id ?? null;

  const leaderboardQuery = useQuery({
    queryKey: ['leaderboard', effectiveLeaderboardPkgId],
    queryFn: () =>
      tryoutService.getLeaderboard(effectiveLeaderboardPkgId!, {
        page: 1,
        limit: 50,
      }),
    enabled:
      activeTab === 'leaderboard' &&
      !previewMode &&
      Boolean(effectiveLeaderboardPkgId),
  });

  // Reset previewMode automatically when a live fetch for the active tab succeeds
  useEffect(() => {
    if (!previewMode) return;
    if (
      (activeTab === 'courses' && coursesQuery.isSuccess && !coursesQuery.isError) ||
      (activeTab === 'tryouts' && packagesQuery.isSuccess && !packagesQuery.isError) ||
      (activeTab === 'programs' && programsQuery.isSuccess && !programsQuery.isError) ||
      (activeTab === 'leaderboard' &&
        packagesQuery.isSuccess &&
        !packagesQuery.isError &&
        leaderboardQuery.isSuccess &&
        !leaderboardQuery.isError)
    ) {
      setPreviewMode(false);
    }
  }, [
    previewMode,
    activeTab,
    coursesQuery.isSuccess,
    coursesQuery.isError,
    packagesQuery.isSuccess,
    packagesQuery.isError,
    programsQuery.isSuccess,
    programsQuery.isError,
    leaderboardQuery.isSuccess,
    leaderboardQuery.isError,
  ]);

  const handleShare = async (targetPath: string, title: string) => {
    const url = `${window.location.origin}${targetPath}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Tautan disalin', title);
    } catch {
      toast.info('Tautan konten', url);
    }
  };

  const leaderboardData = useMemo(() => {
    if (previewMode) {
      if (effectiveLeaderboardPkgId && MOCK_LEADERBOARDS[effectiveLeaderboardPkgId]) {
        return MOCK_LEADERBOARDS[effectiveLeaderboardPkgId];
      }
      return Object.values(MOCK_LEADERBOARDS)[0];
    }
    return leaderboardQuery.data;
  }, [previewMode, effectiveLeaderboardPkgId, leaderboardQuery.data]);

  const courseCards: LearnCardItem[] = useMemo(() => {
    return courses
      .map((c) => {
        const prog = courseProgressMap.get(c.id);
        return {
          id: c.id,
          kind: 'course' as const,
          href: `/courses/${c.slug}`,
          title: c.title,
          thumbnailUrl: c.thumbnailUrl,
          topBadge: c.isFree ? 'Gratis' : 'Premium',
          statusBadge: prog && prog.percentage === 100 ? 'Selesai' : null,
          primaryMetric: {
            label: 'Progres',
            value: prog ? prog.percentage : null,
          },
          secondaryMetric: {
            label: 'Penyelesaian',
            value:
              prog && prog.totalLessons > 0
                ? Math.round((prog.completedLessons / prog.totalLessons) * 100)
                : null,
          },
          tags: [c.category, c.level].filter(Boolean),
          updatedAt: c.updatedAt,
          metaText: prog
            ? `Diperbarui ${formatRelativeTime(c.updatedAt)} • ${prog.completedLessons}/${prog.totalLessons} materi`
            : `Diperbarui ${formatRelativeTime(c.updatedAt)} • Kursus LMS`,
        };
      })
      .sort((a, b) =>
        sortBy === 'title'
          ? a.title.localeCompare(b.title)
          : new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      );
  }, [courses, courseProgressMap, sortBy]);

  const tryoutCards: LearnCardItem[] = useMemo(() => {
    const q = search.trim().toLowerCase();
    return packages
      .filter(
        (p) =>
          !q ||
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q),
      )
      .map((p) => {
        const stats = packageAttemptMap.get(p.id);
        const progName = programs.find((pr) => pr.id === p.programId)?.name;
        return {
          id: p.id,
          kind: 'tryout' as const,
          href: `/tryouts/${p.id}`,
          title: p.title,
          thumbnailUrl: null,
          topBadge: p.isFree ? 'Tryout Gratis' : 'Tryout Pro',
          statusBadge:
            !p.isActive
              ? 'Draft'
              : stats?.status === 'ONGOING'
                ? 'Berlangsung'
                : null,
          primaryMetric: {
            label: 'Akurasi',
            value: stats?.accuracy ?? null,
          },
          secondaryMetric: {
            label: 'Penyelesaian',
            value: stats?.completion ?? null,
          },
          tags: [progName ?? 'Tryout CBT', `${p.totalDurationMinutes} mnt`],
          updatedAt: p.updatedAt,
          metaText: `Diperbarui ${formatRelativeTime(p.updatedAt)} • ${p.totalDurationMinutes} menit`,
        };
      })
      .sort((a, b) =>
        sortBy === 'title'
          ? a.title.localeCompare(b.title)
          : new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      );
  }, [packages, programs, packageAttemptMap, search, sortBy]);

  const chips: FilterChip[] = [];
  if (categoryFilter) chips.push({ key: 'category', label: `Kategori: ${categoryFilter}` });
  if (levelFilter) chips.push({ key: 'level', label: `Level: ${levelFilter}` });
  if (freeFilter !== null) {
    chips.push({ key: 'free', label: freeFilter ? 'Gratis' : 'Premium' });
  }
  if (programIdFilter) {
    const pName = programs.find((p) => p.id === programIdFilter)?.name ?? `#${programIdFilter}`;
    chips.push({ key: 'program', label: `Program: ${pName}` });
  }

  const resetFilters = () => {
    setCategoryFilter('');
    setLevelFilter('');
    setFreeFilter(null);
    setProgramIdFilter(null);
    setSearch('');
    const next = new URLSearchParams(searchParams);
    next.delete('program');
    setSearchParams(next, { replace: true });
  };

  const handleLoadPreview = () => {
    setPreviewMode(true);
    toast.info('Data pratinjau lokal dimuat');
  };

  return (
    <AppShell
      title="BelajarKita Workspace"
      headerRight={
        <div className="flex items-center gap-2">
          {isAdmin && (
            <Link
              to="/admin"
              className={cn(
                buttonVariants({ variant: 'outline', size: 'sm' }),
                'rounded-xl h-8 px-3 text-[12px]',
              )}
            >
              Admin Studio
            </Link>
          )}
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              if (!isAuthenticated) {
                navigate(`/login?redirect=${encodeURIComponent(`/learn?tab=${activeTab}`)}`);
                return;
              }
              openCreateDiscussion();
            }}
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Tanya Forum</span>
          </Button>
        </div>
      }
    >
      <WorkspaceTabs
        tabs={[
          { id: 'courses', label: 'Kursus' },
          { id: 'tryouts', label: 'Paket Tryout' },
          { id: 'programs', label: 'Program Belajar' },
          { id: 'attempts', label: 'Riwayat Attempt' },
          { id: 'leaderboard', label: 'Leaderboard' },
        ]}
        activeTab={activeTab}
        onChange={(id) => changeTab(id as LearnTab)}
      />

      <div className="max-w-[1200px] mx-auto w-full">
        {(activeTab === 'courses' || activeTab === 'tryouts') && (
          <WorkspaceToolbar
            chips={chips}
            onRemoveChip={(key) => {
              if (key === 'category') setCategoryFilter('');
              if (key === 'level') setLevelFilter('');
              if (key === 'free') setFreeFilter(null);
              if (key === 'program') {
                setProgramIdFilter(null);
                const next = new URLSearchParams(searchParams);
                next.delete('program');
                setSearchParams(next, { replace: true });
              }
            }}
            onResetFilters={resetFilters}
            filterPopover={
              <div className="space-y-3 text-[12px]">
                {activeTab === 'courses' && (
                  <>
                    <div>
                      <label
                        htmlFor="hub-filter-category"
                        className="block font-medium text-foreground mb-1"
                      >
                        Kategori
                      </label>
                      <Input
                        id="hub-filter-category"
                        name="category"
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        placeholder="Contoh: UTBK, Matematika"
                        className="h-8 rounded-lg px-2.5 text-[12px]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="hub-filter-level"
                        className="block font-medium text-foreground mb-1"
                      >
                        Level
                      </label>
                      <Input
                        id="hub-filter-level"
                        name="level"
                        value={levelFilter}
                        onChange={(e) => setLevelFilter(e.target.value)}
                        placeholder="Pemula / Menengah"
                        className="h-8 rounded-lg px-2.5 text-[12px]"
                      />
                    </div>
                  </>
                )}
                <div>
                  <span className="block font-medium text-foreground mb-1">Akses</span>
                  <div className="flex gap-1.5">
                    {[
                      { label: 'Semua', val: null },
                      { label: 'Gratis', val: true },
                      { label: 'Premium', val: false },
                    ].map((opt) => (
                      <button
                        key={String(opt.val)}
                        type="button"
                        onClick={() => setFreeFilter(opt.val)}
                        className={cn(
                          'rounded-lg px-2.5 py-1 text-[12px] font-medium border cursor-pointer transition-[color,background-color,border-color,transform] duration-150 ease-[var(--ease-ui)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                          freeFilter === opt.val
                            ? 'border-primary bg-accent text-accent-foreground'
                            : 'border-border text-muted-foreground hover:text-foreground',
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            }
            sortValue={sortBy}
            sortOptions={[
              { value: 'newest', label: 'Terbaru Diperbarui' },
              { value: 'title', label: 'Judul (A-Z)' },
            ]}
            onSortChange={(val) => setSortBy(val as 'newest' | 'title')}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            totalCount={
              activeTab === 'courses' ? courseCards.length : tryoutCards.length
            }
            countUnit={activeTab === 'courses' ? 'kursus' : 'paket'}
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder={
              activeTab === 'courses' ? 'Cari kursus…' : 'Cari paket tryout…'
            }
          />
        )}

        <div className="px-4 sm:px-6 py-4">
          {/* TAB 1: COURSES */}
          {activeTab === 'courses' &&
            (!previewMode && coursesQuery.isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {Array.from({ length: 6 }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : !previewMode && coursesQuery.isError ? (
              <QueryErrorState
                title="Gagal memuat data"
                onRetry={() => {
                  setPreviewMode(false);
                  void coursesQuery.refetch();
                }}
                onLoadPreview={handleLoadPreview}
                isRetrying={coursesQuery.isFetching}
              />
            ) : courseCards.length === 0 ? (
              <EmptyState
                icon={<BookOpen className="w-5 h-5" aria-hidden="true" />}
                title="Konten tidak ditemukan"
                description="Coba ubah filter atau kata kunci pencarian Anda."
                actionLabel={chips.length > 0 || search ? 'Reset Filter' : undefined}
                onAction={chips.length > 0 || search ? resetFilters : undefined}
              />
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {courseCards.map((card, idx) => (
                  <LearningCard
                    key={card.id}
                    id={card.id}
                    kind={card.kind}
                    href={card.href}
                    title={card.title}
                    thumbnailUrl={card.thumbnailUrl}
                    topBadge={card.topBadge}
                    statusBadge={card.statusBadge}
                    primaryMetric={card.primaryMetric}
                    secondaryMetric={card.secondaryMetric}
                    tags={card.tags}
                    metaText={card.metaText}
                    viewMode="grid"
                    staggerIndex={idx}
                    onShare={() => void handleShare(card.href, card.title)}
                    onEdit={
                      isAdmin && !previewMode
                        ? () => navigate('/admin?tab=courses')
                        : undefined
                    }
                    onDelete={
                      isAdmin && !previewMode
                        ? () =>
                            setDeleteTarget({
                              id: card.id,
                              kind: 'course',
                              title: card.title,
                            })
                        : undefined
                    }
                  />
                ))}
              </div>
            ) : (
              <div className="space-y-2.5">
                {courseCards.map((card, idx) => (
                  <LearningCard
                    key={card.id}
                    id={card.id}
                    kind={card.kind}
                    href={card.href}
                    title={card.title}
                    thumbnailUrl={card.thumbnailUrl}
                    topBadge={card.topBadge}
                    statusBadge={card.statusBadge}
                    primaryMetric={card.primaryMetric}
                    secondaryMetric={card.secondaryMetric}
                    tags={card.tags}
                    metaText={card.metaText}
                    viewMode="list"
                    staggerIndex={idx}
                    onShare={() => void handleShare(card.href, card.title)}
                    onEdit={
                      isAdmin && !previewMode
                        ? () => navigate('/admin?tab=courses')
                        : undefined
                    }
                    onDelete={
                      isAdmin && !previewMode
                        ? () =>
                            setDeleteTarget({
                              id: card.id,
                              kind: 'course',
                              title: card.title,
                            })
                        : undefined
                    }
                  />
                ))}
              </div>
            ))}

          {/* TAB 2: TRYOUT PACKAGES */}
          {activeTab === 'tryouts' &&
            (!previewMode && packagesQuery.isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {Array.from({ length: 6 }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : !previewMode && packagesQuery.isError ? (
              <QueryErrorState
                title="Gagal memuat data"
                onRetry={() => {
                  setPreviewMode(false);
                  void packagesQuery.refetch();
                }}
                onLoadPreview={handleLoadPreview}
                isRetrying={packagesQuery.isFetching}
              />
            ) : tryoutCards.length === 0 ? (
              <EmptyState
                icon={<FileQuestion className="w-5 h-5" aria-hidden="true" />}
                title="Konten tidak ditemukan"
                description="Coba atur ulang filter program atau kata kunci pencarian."
                actionLabel={chips.length > 0 || search ? 'Reset Filter' : undefined}
                onAction={chips.length > 0 || search ? resetFilters : undefined}
              />
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {tryoutCards.map((card, idx) => (
                  <LearningCard
                    key={card.id}
                    id={card.id}
                    kind={card.kind}
                    href={card.href}
                    title={card.title}
                    thumbnailUrl={card.thumbnailUrl}
                    topBadge={card.topBadge}
                    statusBadge={card.statusBadge}
                    primaryMetric={card.primaryMetric}
                    secondaryMetric={card.secondaryMetric}
                    tags={card.tags}
                    metaText={card.metaText}
                    viewMode="grid"
                    staggerIndex={idx}
                    onShare={() => void handleShare(card.href, card.title)}
                    onEdit={
                      isAdmin && !previewMode
                        ? () => navigate('/admin?tab=tryouts')
                        : undefined
                    }
                    onDelete={
                      isAdmin && !previewMode
                        ? () =>
                            setDeleteTarget({
                              id: card.id,
                              kind: 'tryout',
                              title: card.title,
                            })
                        : undefined
                    }
                  />
                ))}
              </div>
            ) : (
              <div className="space-y-2.5">
                {tryoutCards.map((card, idx) => (
                  <LearningCard
                    key={card.id}
                    id={card.id}
                    kind={card.kind}
                    href={card.href}
                    title={card.title}
                    thumbnailUrl={card.thumbnailUrl}
                    topBadge={card.topBadge}
                    statusBadge={card.statusBadge}
                    primaryMetric={card.primaryMetric}
                    secondaryMetric={card.secondaryMetric}
                    tags={card.tags}
                    metaText={card.metaText}
                    viewMode="list"
                    staggerIndex={idx}
                    onShare={() => void handleShare(card.href, card.title)}
                    onEdit={
                      isAdmin && !previewMode
                        ? () => navigate('/admin?tab=tryouts')
                        : undefined
                    }
                    onDelete={
                      isAdmin && !previewMode
                        ? () =>
                            setDeleteTarget({
                              id: card.id,
                              kind: 'tryout',
                              title: card.title,
                            })
                        : undefined
                    }
                  />
                ))}
              </div>
            ))}

          {/* TAB 3: PROGRAMS */}
          {activeTab === 'programs' &&
            (!previewMode && programsQuery.isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {Array.from({ length: 3 }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : !previewMode && programsQuery.isError ? (
              <QueryErrorState
                title="Gagal memuat data"
                onRetry={() => {
                  setPreviewMode(false);
                  void programsQuery.refetch();
                }}
                onLoadPreview={handleLoadPreview}
                isRetrying={programsQuery.isFetching}
              />
            ) : programs.length === 0 ? (
              <EmptyState
                icon={<Layers className="w-5 h-5" aria-hidden="true" />}
                title="Konten tidak ditemukan"
                description="Belum ada program belajar yang tersedia saat ini."
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {programs.map((prog, idx) => (
                  <div
                    key={prog.id}
                    className={cn(
                      'rounded-xl border border-border bg-card p-5 flex flex-col justify-between gap-4 transition-[border-color,box-shadow] duration-150 ease-[var(--ease-ui)] hover:border-primary/40 hover:shadow-[0_4px_16px_rgba(15,23,42,0.05)]',
                      idx < 6 && `animate-fade-up stagger-${idx + 1}`,
                    )}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant={prog.isActive ? 'success' : 'neutral'}>
                          {prog.isActive ? 'Aktif' : 'Nonaktif'}
                        </Badge>
                        <span className="text-[12px] text-muted-foreground">
                          #{prog.slug}
                        </span>
                      </div>
                      <h3 className="mt-3 text-[16px] font-semibold text-foreground leading-snug">
                        {prog.name}
                      </h3>
                      <p className="mt-1.5 text-[13px] text-muted-foreground line-clamp-2 leading-relaxed">
                        {prog.description || 'Program pembelajaran terstruktur BelajarKita.'}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setProgramIdFilter(prog.id);
                        setActiveTab('tryouts');
                        setSearchParams({ tab: 'tryouts', program: String(prog.id) });
                      }}
                    >
                      Lihat Paket Tryout
                    </Button>
                  </div>
                ))}
              </div>
            ))}

          {/* TAB 4: MY ATTEMPTS (AUTH-GATED) */}
          {activeTab === 'attempts' &&
            (!isAuthenticated ? (
              <div className="rounded-xl border border-border bg-card px-6 py-12 text-center flex flex-col items-center justify-center animate-fade-up">
                <div
                  aria-hidden="true"
                  className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-accent text-accent-foreground"
                >
                  <Lock className="w-5 h-5" />
                </div>
                <h2 className="text-[16px] font-semibold text-foreground">
                  Masuk untuk Melihat Riwayat Attempt
                </h2>
                <p className="mt-1.5 max-w-md text-[13px] text-muted-foreground">
                  Riwayat pengerjaan tryout, skor akhir, dan pembahasan soal tersedia setelah Anda masuk ke akun BelajarKita.
                </p>
                <Link
                  to="/login?redirect=/learn?tab=attempts"
                  className={cn(
                    buttonVariants({ variant: 'default', size: 'sm' }),
                    'mt-5 rounded-xl h-9 px-4 text-[13px]',
                  )}
                >
                  Masuk Sekarang
                </Link>
              </div>
            ) : attemptsQuery.isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {Array.from({ length: 3 }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : attemptsQuery.isError ? (
              <QueryErrorState
                title="Gagal memuat data"
                description="Gagal mengambil riwayat attempt Anda. Silakan coba lagi."
                onRetry={() => void attemptsQuery.refetch()}
                isRetrying={attemptsQuery.isFetching}
              />
            ) : attempts.length === 0 ? (
              <EmptyState
                icon={<Clock className="w-5 h-5" aria-hidden="true" />}
                title="Belum ada riwayat pengerjaan tryout"
                description="Mulai paket tryout pertamamu untuk melihat skor, analisis benar/salah, dan pembahasan."
                actionLabel="Jelajahi Paket Tryout"
                onAction={() => changeTab('tryouts')}
              />
            ) : (
              <div className="overflow-x-auto rounded-xl border border-border bg-card">
                <table className="w-full text-left text-[12px]">
                  <thead className="border-b border-border bg-muted/50 text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3 font-medium">Paket Tryout</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Skor</th>
                      <th className="px-4 py-3 font-medium">Benar / Salah</th>
                      <th className="px-4 py-3 font-medium">Mulai</th>
                      <th className="px-4 py-3 font-medium text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {attempts.map((att) => (
                      <tr
                        key={att.id}
                        className="transition-colors duration-150 ease-[var(--ease-ui)] hover:bg-muted/40"
                      >
                        <td className="px-4 py-3 font-semibold text-foreground">
                          {att.tryoutPackage?.title ?? `Paket #${att.packageId}`}
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={
                              att.status === 'ONGOING'
                                ? 'warning'
                                : att.status === 'EVALUATED'
                                  ? 'success'
                                  : 'primary'
                            }
                          >
                            {att.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 font-semibold tabular-nums text-foreground">
                          {att.status === 'ONGOING' ? '-' : att.totalScore}
                        </td>
                        <td className="px-4 py-3 tabular-nums text-muted-foreground">
                          {att.status === 'ONGOING'
                            ? '-'
                            : `${att.totalCorrect} benar / ${att.totalWrong} salah`}
                        </td>
                        <td className="px-4 py-3 tabular-nums text-muted-foreground">
                          {formatDateTime(att.startedAt)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {att.status === 'ONGOING' ? (
                            <Link
                              to={`/attempts/${att.id}/exam`}
                              className={cn(
                                buttonVariants({ variant: 'default', size: 'sm' }),
                                'rounded-xl h-8 px-3 text-[12px]',
                              )}
                            >
                              <Play className="w-3 h-3" aria-hidden="true" />
                              Lanjutkan
                            </Link>
                          ) : (
                            <Link
                              to={`/attempts/${att.id}/review`}
                              className={cn(
                                buttonVariants({ variant: 'outline', size: 'sm' }),
                                'rounded-xl h-8 px-3 text-[12px]',
                              )}
                            >
                              <Eye className="w-3 h-3" aria-hidden="true" />
                              Review
                            </Link>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}

          {/* TAB 5: LEADERBOARD */}
          {activeTab === 'leaderboard' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-[16px] font-semibold text-foreground">
                    Peringkat Tryout Terbaik
                  </h2>
                  <p className="text-[12px] text-muted-foreground">
                    Diurutkan berdasarkan total skor tertinggi dan waktu pengerjaan tercepat.
                  </p>
                </div>
                {packages.length > 0 && (
                  <div>
                    <label htmlFor="leaderboard-pkg-select" className="sr-only">
                      Pilih paket tryout leaderboard
                    </label>
                    <Select
                      id="leaderboard-pkg-select"
                      name="packageId"
                      aria-label="Pilih paket tryout leaderboard"
                      value={effectiveLeaderboardPkgId ?? ''}
                      onChange={(e) =>
                        setSelectedLeaderboardPkgId(Number(e.target.value))
                      }
                      className="h-9 rounded-xl px-3 text-[12px] font-medium"
                    >
                      {packages.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title}
                        </option>
                      ))}
                    </Select>
                  </div>
                )}
              </div>

              {!previewMode && (packagesQuery.isError || leaderboardQuery.isError) ? (
                <QueryErrorState
                  title="Gagal memuat data"
                  onRetry={() => {
                    setPreviewMode(false);
                    void packagesQuery.refetch();
                    if (effectiveLeaderboardPkgId) {
                      void leaderboardQuery.refetch();
                    }
                  }}
                  onLoadPreview={handleLoadPreview}
                  isRetrying={
                    packagesQuery.isFetching || leaderboardQuery.isFetching
                  }
                />
              ) : !previewMode &&
                (packagesQuery.isLoading || leaderboardQuery.isLoading) ? (
                <div
                  aria-hidden="true"
                  className="rounded-xl border border-border bg-card p-4 space-y-3"
                >
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-4 py-1.5">
                      <div className="h-4 w-10 rounded-md bg-muted" />
                      <div className="h-4 w-32 rounded-md bg-muted" />
                      <div className="h-4 w-16 rounded-md bg-muted" />
                      <div className="h-4 w-24 rounded-md bg-muted" />
                      <div className="h-4 w-16 rounded-md bg-muted" />
                    </div>
                  ))}
                </div>
              ) : !effectiveLeaderboardPkgId ? (
                <EmptyState
                  icon={<SearchX className="w-5 h-5" aria-hidden="true" />}
                  title="Konten tidak ditemukan"
                  description="Belum ada paket tryout untuk ditampilkan."
                />
              ) : !leaderboardData?.data.length ? (
                <EmptyState
                  icon={<Trophy className="w-5 h-5" aria-hidden="true" />}
                  title="Belum ada peserta di leaderboard ini"
                  description="Jadilah yang pertama menyelesaikan tryout ini."
                  action={
                    <Link
                      to={`/tryouts/${effectiveLeaderboardPkgId}`}
                      className={cn(
                        buttonVariants({ variant: 'default', size: 'sm' }),
                        'rounded-xl h-8 px-3 text-[12px]',
                      )}
                    >
                      Buka Paket Tryout
                    </Link>
                  }
                />
              ) : (
                <div className="overflow-x-auto rounded-xl border border-border bg-card">
                  <table className="w-full text-left text-[12px]">
                    <thead className="border-b border-border bg-muted/50 text-muted-foreground">
                      <tr>
                        <th className="px-4 py-3 font-medium">Peringkat</th>
                        <th className="px-4 py-3 font-medium">Peserta</th>
                        <th className="px-4 py-3 font-medium">Skor Total</th>
                        <th className="px-4 py-3 font-medium">Benar / Salah</th>
                        <th className="px-4 py-3 font-medium">Durasi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {leaderboardData.data.map((entry) => (
                        <tr
                          key={entry.attemptId}
                          className="transition-colors duration-150 ease-[var(--ease-ui)] hover:bg-muted/40"
                        >
                          <td className="px-4 py-3 font-semibold tabular-nums">
                            <span
                              className={
                                entry.rank === 1
                                  ? 'text-[#F59E0B]'
                                  : entry.rank === 2
                                    ? 'text-slate-400'
                                    : entry.rank === 3
                                      ? 'text-amber-700'
                                      : 'text-foreground'
                              }
                            >
                              #{entry.rank}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-medium text-foreground">
                            @{entry.username}
                          </td>
                          <td className="px-4 py-3 font-semibold tabular-nums text-primary">
                            {entry.totalScore}
                          </td>
                          <td className="px-4 py-3 tabular-nums text-muted-foreground">
                            {entry.totalCorrect} benar / {entry.totalWrong} salah
                          </td>
                          <td className="px-4 py-3 tabular-nums text-muted-foreground">
                            {formatDurationSeconds(entry.durationSeconds)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Hapus Konten"
        description={
          deleteTarget
            ? `Apakah Anda yakin ingin menghapus "${deleteTarget.title}"?`
            : undefined
        }
        maxWidthClass="max-w-md"
      >
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setDeleteTarget(null)}
          >
            Batal
          </Button>
          <Button
            type="button"
            variant="danger"
            size="sm"
            disabled={deleteMutation.isPending}
            onClick={() => {
              if (deleteTarget) {
                deleteMutation.mutate({
                  id: deleteTarget.id,
                  kind: deleteTarget.kind,
                });
              }
            }}
          >
            {deleteMutation.isPending ? 'Menghapus…' : 'Hapus'}
          </Button>
        </div>
      </Modal>
    </AppShell>
  );
}
