import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  MessageSquare,
  Plus,
  Coins,
  CheckCircle2,
  Eye,
  MessageCircle,
  SearchX,
  LogIn,
  BookOpen,
  FileQuestion,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useUi } from '@/contexts/UiContext';
import { discussionService } from '@/services/community.service';
import { MOCK_DISCUSSIONS } from '@/lib/mockFallback';
import { formatRelativeTime, getAvatarUrl } from '@/lib/format';
import type { DiscussionCategory } from '@/types/api';
import { AppShell } from '@/components/AppShell';
import { WorkspaceTabs } from '@/components/WorkspaceTabs';
import { WorkspaceToolbar, type FilterChip } from '@/components/WorkspaceToolbar';
import { ChatPanel } from '@/components/ChatPanel';
import { HighlighterScribble } from '@/components/NotebookDoodles';
import {
  Button,
  EmptyState,
  QueryErrorState,
} from '@/components/ui/Primitives';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';

const CATEGORY_LABELS: Record<DiscussionCategory, string> = {
  GENERAL: 'Diskusi Umum',
  COURSE_LESSON: 'Bab Materi',
  TRYOUT_QUESTION: 'Soal Tryout',
};

const CATEGORY_PILLS: Array<{ id: DiscussionCategory | ''; label: string }> = [
  { id: '', label: 'Semua Topik' },
  { id: 'COURSE_LESSON', label: 'Bab Materi' },
  { id: 'TRYOUT_QUESTION', label: 'Soal Tryout' },
  { id: 'GENERAL', label: 'Diskusi Umum' },
];

export function CommunityPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();
  const { openCreateDiscussion, chatRoom, setChatRoom } = useUi();

  const initialTab = searchParams.get('tab') === 'chat' ? 'chat' : 'forum';
  const [activeTab, setActiveTab] = useState<'forum' | 'chat'>(initialTab);
  const [category, setCategory] = useState<DiscussionCategory | ''>('');
  const [isResolved, setIsResolved] = useState<boolean | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [useSampleData, setUseSampleData] = useState(false);

  useEffect(() => {
    setActiveTab(searchParams.get('tab') === 'chat' ? 'chat' : 'forum');
  }, [searchParams]);

  const changeTab = (tab: 'forum' | 'chat') => {
    setActiveTab(tab);
    setSearchParams({ tab }, { replace: true });
  };

  const handleCreateDiscussion = () => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/community');
      return;
    }
    openCreateDiscussion();
  };

  const resetFilters = () => {
    setCategory('');
    setIsResolved(null);
    setSearch('');
    setPage(1);
  };

  const {
    data: threadsRes,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ['discussions', category, isResolved, search, page],
    queryFn: () =>
      discussionService.list({
        page,
        limit: 18,
        ...(category ? { category } : {}),
        ...(isResolved !== null ? { isResolved } : {}),
        ...(search.trim() ? { search: search.trim() } : {}),
      }),
    enabled: activeTab === 'forum' && !useSampleData,
  });

  const sampleThreads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return MOCK_DISCUSSIONS.filter((item) => {
      if (category && item.category !== category) return false;
      if (isResolved !== null && item.isResolved !== isResolved) return false;
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !item.content.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [category, isResolved, search]);

  const threads = useSampleData ? sampleThreads : (threadsRes?.data ?? []);
  const totalCount = useSampleData
    ? sampleThreads.length
    : (threadsRes?.total ?? 0);
  const hasActiveFilters = Boolean(
    category || isResolved !== null || search.trim(),
  );

  const chips: FilterChip[] = [];
  if (category) {
    chips.push({
      key: 'category',
      label: `Topik: ${CATEGORY_LABELS[category]}`,
    });
  }
  if (isResolved !== null) {
    chips.push({
      key: 'resolved',
      label: isResolved ? 'Status: Terjawab' : 'Status: Belum Terjawab',
    });
  }

  return (
    <AppShell
      title="Komunitas Pelajar"
      headerRight={
        <Button
          size="sm"
          onClick={handleCreateDiscussion}
          className="rounded-full bg-[#000000] px-4 font-display font-extrabold text-white hover:bg-[#8044FF] dark:bg-[#A0FF83] dark:text-[#000000] dark:hover:bg-[#8DF570]"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Tanya Soal Baru
        </Button>
      }
    >
      <WorkspaceTabs
        tabs={[
          { id: 'forum', label: 'Forum Tanya Jawab' },
          { id: 'chat', label: 'Global Chat Live' },
        ]}
        activeTab={activeTab}
        onChange={(id) => changeTab(id as 'forum' | 'chat')}
      />

      {activeTab === 'forum' ? (
        <>
          {/* Student Notebook Forum Header + Quick Ronas IT Filter Pills */}
          <div className="mx-auto max-w-[1200px] px-4 pt-5 pb-2 sm:px-6">
            <div className="flex flex-col gap-4 rounded-[26px] bg-[#F4F5FA] dark:bg-[#161822] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="font-display text-[22px] sm:text-[26px] font-extrabold tracking-tight text-foreground">
                    Forum Tanya Jawab
                  </h2>
                  <HighlighterScribble className="h-5 w-24" />
                </div>
                <p className="max-w-xl text-[13px] leading-relaxed text-muted-foreground">
                  Diskusikan soal UTBK-SNBT, Matematika Lanjut, Sains SMA, hingga OSN bersama sesama pelajar. Sematkan bounty koin untuk apresiasi penjelasan terbaik.
                </p>
              </div>

              <Button
                onClick={handleCreateDiscussion}
                className="h-11 shrink-0 self-start sm:self-center rounded-full bg-[#8044FF] px-5 font-display text-[13px] font-extrabold text-white hover:bg-[#6B35E8]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Tanya Soal Baru
              </Button>
            </div>

            {/* Ronas IT Capsule Category & Status Pills */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
              <div
                role="group"
                aria-label="Filter topik diskusi"
                className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5"
              >
                {CATEGORY_PILLS.map((pill) => {
                  const active = category === pill.id;
                  return (
                    <button
                      key={pill.label}
                      type="button"
                      onClick={() => {
                        setCategory(pill.id);
                        setPage(1);
                      }}
                      className={cn(
                        'inline-flex min-h-[38px] shrink-0 items-center rounded-full px-4 py-1.5 text-[12px] font-extrabold transition-colors duration-150 ease-[var(--ease-ui)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
                        active
                          ? 'bg-[#000000] text-white dark:bg-[#A0FF83] dark:text-[#000000]'
                          : 'bg-[#F4F5FA] text-foreground/80 hover:bg-[#E9D5FF]/55 dark:bg-[#1D202B] dark:text-foreground/80',
                      )}
                    >
                      {pill.label}
                    </button>
                  );
                })}
              </div>

              <div
                role="group"
                aria-label="Filter status jawaban"
                className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5"
              >
                {[
                  { label: 'Semua Status', val: null },
                  { label: 'Belum Terjawab', val: false },
                  { label: 'Terjawab', val: true },
                ].map((opt) => {
                  const active = isResolved === opt.val;
                  return (
                    <button
                      key={String(opt.val)}
                      type="button"
                      onClick={() => {
                        setIsResolved(opt.val);
                        setPage(1);
                      }}
                      className={cn(
                        'inline-flex min-h-[36px] shrink-0 items-center rounded-full px-3.5 py-1 text-[12px] font-bold transition-colors duration-150 ease-[var(--ease-ui)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
                        active
                          ? opt.val === true
                            ? 'bg-[#A0FF83] text-[#000000]'
                            : 'bg-[#8044FF] text-white'
                          : 'border border-[#000000]/10 dark:border-border bg-card text-muted-foreground hover:text-foreground',
                      )}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <WorkspaceToolbar
            chips={chips}
            onRemoveChip={(key) => {
              if (key === 'category') setCategory('');
              if (key === 'resolved') setIsResolved(null);
              setPage(1);
            }}
            onResetFilters={resetFilters}
            totalCount={totalCount}
            countUnit="pertanyaan"
            searchValue={search}
            onSearchChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            searchPlaceholder="Cari soal, konsep, atau kata kunci diskusi…"
          />

          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-4 space-y-3.5">
            {useSampleData && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#8044FF]/25 bg-[#F4F5FA] dark:bg-[#181B26] px-4 py-2.5 text-xs text-foreground">
                <span>Menampilkan contoh diskusi komunitas offline.</span>
                <button
                  type="button"
                  onClick={() => {
                    setUseSampleData(false);
                    void refetch();
                  }}
                  className="rounded-full bg-[#000000] px-3 py-1 font-bold text-white hover:bg-[#8044FF] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Muat Data Server
                </button>
              </div>
            )}

            {isLoading && !useSampleData ? (
              <div
                aria-label="Memuat daftar diskusi…"
                className="space-y-3"
              >
                {[0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    aria-hidden="true"
                    className="rounded-[24px] border border-[#000000]/10 dark:border-border bg-card p-5 space-y-3"
                  >
                    <div className="flex items-center gap-2">
                      <div className="h-6 w-24 rounded-full bg-muted" />
                      <div className="h-6 w-20 rounded-full bg-muted" />
                    </div>
                    <div className="h-5 w-3/4 rounded-lg bg-muted" />
                    <div className="h-4 w-full rounded-lg bg-muted" />
                    <div className="flex items-center justify-between pt-2">
                      <div className="h-7 w-36 rounded-full bg-muted" />
                      <div className="h-7 w-20 rounded-full bg-muted" />
                    </div>
                  </div>
                ))}
              </div>
            ) : isError && !useSampleData ? (
              <QueryErrorState
                onRetry={() => void refetch()}
                onLoadPreview={() => setUseSampleData(true)}
                isRetrying={isFetching}
              />
            ) : threads.length === 0 ? (
              <EmptyState
                icon={<SearchX className="h-5 w-5" />}
                title="Belum ada diskusi yang cocok"
                description="Coba ganti filter topik di atas atau ajukan pertanyaan baru agar dibantu teman belajar lainnya."
                action={
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {hasActiveFilters && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={resetFilters}
                        className="rounded-full"
                      >
                        Reset Filter
                      </Button>
                    )}
                    <Button
                      size="sm"
                      onClick={handleCreateDiscussion}
                      className="rounded-full bg-[#000000] text-white hover:bg-[#8044FF]"
                    >
                      Tanya Soal Pertama
                    </Button>
                  </div>
                }
              />
            ) : (
              <>
                {/* Student Notebook Q&A Thread Cards */}
                <div className="space-y-3">
                  {threads.map((thread, idx) => {
                    const authorName =
                      thread.author.profile?.fullName || thread.author.username;
                    const catPillClass =
                      thread.category === 'TRYOUT_QUESTION'
                        ? 'bg-[#8044FF] text-white'
                        : thread.category === 'COURSE_LESSON'
                          ? 'bg-[#E9D5FF] text-[#000000]'
                          : 'bg-[#F4F5FA] dark:bg-[#232736] text-foreground';

                    return (
                      <article
                        key={thread.id}
                        className={cn(
                          'group rounded-[24px] border-2 border-[#000000]/10 dark:border-border bg-card p-4 sm:p-5 transition-colors duration-150 ease-[var(--ease-ui)] hover:border-[#8044FF]/55 animate-fade-up',
                          idx < 6 && `stagger-${idx + 1}`,
                        )}
                      >
                        {/* Top Badges Row */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={cn(
                                'inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-extrabold',
                                catPillClass,
                              )}
                            >
                              {thread.category === 'COURSE_LESSON' && (
                                <BookOpen
                                  className="h-3 w-3"
                                  aria-hidden="true"
                                />
                              )}
                              {thread.category === 'TRYOUT_QUESTION' && (
                                <FileQuestion
                                  className="h-3 w-3"
                                  aria-hidden="true"
                                />
                              )}
                              {CATEGORY_LABELS[thread.category]}
                            </span>

                            {thread.isResolved ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#A0FF83] px-3 py-1 text-[11px] font-extrabold text-[#000000]">
                                <CheckCircle2
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                Terjawab
                              </span>
                            ) : (
                              <span className="inline-flex items-center rounded-full bg-[#F4F5FA] dark:bg-[#232736] px-3 py-1 text-[11px] font-bold text-muted-foreground">
                                Belum Terjawab
                              </span>
                            )}

                            {thread.bountyCoins > 0 && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#ED9AFF] px-3 py-1 text-[11px] font-extrabold text-[#000000] tabular-nums">
                                <Coins
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                +{thread.bountyCoins} Koin
                              </span>
                            )}
                          </div>

                          <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
                            {formatRelativeTime(thread.createdAt)}
                          </span>
                        </div>

                        {/* Question Title & Snippet */}
                        <h3 className="mt-2.5 font-display text-[16px] sm:text-[18px] font-extrabold leading-snug text-foreground">
                          <Link
                            to={`/discussions/${thread.id}`}
                            className="rounded-md hover:text-[#8044FF] dark:hover:text-[#A0FF83] transition-colors duration-150 ease-[var(--ease-ui)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {thread.title}
                          </Link>
                        </h3>

                        <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground line-clamp-2">
                          {thread.content}
                        </p>

                        {/* Footer: Author & Metrics */}
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#000000]/8 dark:border-border pt-3">
                          <Link
                            to={`/u/${thread.author.uuid}`}
                            className="inline-flex min-w-0 items-center gap-2.5 rounded-full pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <img
                              src={getAvatarUrl(
                                thread.author.profile?.avatarUrl,
                                authorName,
                              )}
                              alt={authorName}
                              width={32}
                              height={32}
                              className="h-8 w-8 shrink-0 rounded-full border border-[#000000]/12 dark:border-white/15 bg-[#E9D5FF] object-cover"
                            />
                            <div className="min-w-0">
                              <div className="truncate text-[12px] font-extrabold text-foreground hover:text-[#8044FF]">
                                {authorName}
                              </div>
                              <div className="text-[11px] text-muted-foreground tabular-nums">
                                {thread.author.profile?.reputationPoints ?? 0} poin reputasi
                              </div>
                            </div>
                          </Link>

                          <div className="flex items-center gap-2 text-[12px] tabular-nums">
                            <Link
                              to={`/discussions/${thread.id}`}
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F5FA] dark:bg-[#1D202B] px-3.5 py-1.5 font-bold text-foreground transition-colors duration-150 hover:bg-[#000000] hover:text-white dark:hover:bg-[#A0FF83] dark:hover:text-[#000000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <MessageSquare
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              {thread._count.replies} balasan
                            </Link>
                            <span className="inline-flex items-center gap-1 px-2 text-muted-foreground">
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              {thread.viewCount}
                            </span>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {!useSampleData && threadsRes && threadsRes.totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2.5 pt-3">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => p - 1)}
                      className="rounded-full px-4 font-bold"
                    >
                      Sebelumnya
                    </Button>
                    <span className="rounded-full bg-[#F4F5FA] dark:bg-[#1D202B] px-3.5 py-1.5 text-[12px] font-bold text-foreground tabular-nums">
                      Hal. {threadsRes.page} / {threadsRes.totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page >= threadsRes.totalPages}
                      onClick={() => setPage((p) => p + 1)}
                      className="rounded-full px-4 font-bold"
                    >
                      Berikutnya
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </>
      ) : (
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-4">
          {isAuthenticated ? (
            <>
              <div className="mb-3 flex items-center gap-2 rounded-full bg-[#F4F5FA] dark:bg-[#181B26] px-4 py-2 text-[12px] font-medium text-foreground/80">
                <MessageCircle
                  className="h-4 w-4 shrink-0 text-[#8044FF] dark:text-[#A0FF83]"
                  aria-hidden="true"
                />
                <span className="truncate">
                  Obrolan langsung antar pelajar BelajarKita. Pilih ruang topik atau buat ruang kelompok belajar sendiri.
                </span>
              </div>
              <ChatPanel room={chatRoom} onRoomChange={setChatRoom} />
            </>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-[26px] border-2 border-[#000000]/10 dark:border-border bg-card px-6 py-14 text-center animate-fade-up">
              <div
                aria-hidden="true"
                className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-full bg-[#ED9AFF] text-[#000000]"
              >
                <LogIn className="h-5 w-5" />
              </div>
              <h2 className="font-display text-[18px] font-extrabold text-foreground">
                Masuk untuk Membuka Global Chat
              </h2>
              <p className="mt-1.5 max-w-md text-[13px] text-muted-foreground">
                Obrolan langsung bersama pejuang UTBK, Matematika, dan OSN terbuka bagi seluruh pemilik akun BelajarKita.
              </p>
              <Link
                to="/login?redirect=%2Fcommunity%3Ftab%3Dchat"
                className={cn(
                  buttonVariants({ variant: 'default', size: 'default' }),
                  'mt-5 h-11 rounded-full bg-[#000000] px-6 font-display text-[13px] font-extrabold text-white hover:bg-[#8044FF]',
                )}
              >
                Masuk ke Akun
              </Link>
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
