import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  Clock,
  Play,
  Trophy,
  Calendar,
  ListChecks,
} from 'lucide-react';
import { tryoutService } from '@/services/tryout.service';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { getErrorMessage } from '@/lib/api';
import { formatDateTime, formatDurationSeconds } from '@/lib/format';
import { MOCK_LEADERBOARDS, MOCK_TRYOUT_DETAILS } from '@/lib/mockFallback';
import { AppShell } from '@/components/AppShell';
import {
  HighlighterScribble,
  SubjectScribbleBadge,
} from '@/components/NotebookDoodles';
import {
  Button,
  EmptyState,
  QueryErrorState,
} from '@/components/ui/Primitives';
import { cn } from '@/lib/cn';

const DEFAULT_SAMPLE_DETAIL = Object.values(MOCK_TRYOUT_DETAILS)[0];
const DEFAULT_SAMPLE_LEADERBOARD = Object.values(MOCK_LEADERBOARDS)[0];

function TryoutDetailSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Memuat detail paket tryout…"
      className="space-y-6"
    >
      <div aria-hidden="true" className="space-y-6">
        <div className="rounded-[28px] bg-muted/60 p-6 sm:p-8 space-y-4">
          <div className="flex gap-2">
            <div className="h-6 w-20 rounded-full bg-muted" />
            <div className="h-6 w-32 rounded-full bg-muted" />
          </div>
          <div className="h-8 w-3/4 rounded-xl bg-muted" />
          <div className="h-4 w-full rounded-lg bg-muted" />
          <div className="flex items-center justify-between pt-4">
            <div className="h-6 w-36 rounded-full bg-muted" />
            <div className="h-11 w-48 rounded-full bg-muted" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="h-6 w-40 rounded-lg bg-muted" />
            <div className="space-y-2.5">
              <div className="h-18 rounded-[22px] bg-muted/60" />
              <div className="h-18 rounded-[22px] bg-muted/60" />
            </div>
          </div>
          <div className="space-y-3">
            <div className="h-6 w-44 rounded-lg bg-muted" />
            <div className="h-56 rounded-[24px] bg-muted/60" />
          </div>
        </div>
      </div>
      <span className="sr-only">Memuat detail paket tryout…</span>
    </div>
  );
}

export function TryoutDetailPage() {
  const { id } = useParams<{ id: string }>();
  const packageId = Number(id);
  const validId = Number.isFinite(packageId) && packageId > 0;
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const [starting, setStarting] = useState(false);
  const [sampleMode, setSampleMode] = useState(false);

  useEffect(() => {
    setSampleMode(false);
  }, [packageId]);

  const {
    data: livePkg,
    isLoading,
    isError: isPkgError,
    isFetching: isFetchingPkg,
    refetch: refetchPkg,
  } = useQuery({
    queryKey: ['tryout-package', packageId],
    queryFn: () => tryoutService.getPackage(packageId),
    enabled: validId && !sampleMode,
  });

  const {
    data: liveLeaderboard,
    isLoading: isLeaderboardLoading,
    isError: isLeaderboardError,
    isFetching: isFetchingLeaderboard,
    refetch: refetchLeaderboard,
  } = useQuery({
    queryKey: ['leaderboard', packageId],
    queryFn: () => tryoutService.getLeaderboard(packageId, { page: 1, limit: 15 }),
    enabled: validId && !sampleMode,
  });

  const pkg = sampleMode
    ? (MOCK_TRYOUT_DETAILS[packageId] ?? DEFAULT_SAMPLE_DETAIL)
    : livePkg;
  const leaderboard = sampleMode
    ? (MOCK_LEADERBOARDS[packageId] ?? DEFAULT_SAMPLE_LEADERBOARD)
    : liveLeaderboard;

  const handleStart = async () => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(`/tryouts/${id ?? packageId}`)}`);
      return;
    }
    if (sampleMode) {
      toast.info(
        'Data contoh offline aktif',
        'Muat ulang data dari server untuk memulai sesi simulasi CBT',
      );
      return;
    }

    setStarting(true);
    try {
      const attempt = await tryoutService.startFromPackage(packageId);
      navigate(`/attempts/${attempt.id}/exam`);
    } catch (err) {
      toast.error('Tidak dapat memulai tryout', getErrorMessage(err));
    } finally {
      setStarting(false);
    }
  };

  return (
    <AppShell title={pkg?.title ?? 'Detail Paket Tryout'}>
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-5 space-y-6">
        <Link
          to="/learn?tab=tryouts"
          className="inline-flex min-h-[38px] items-center gap-2 rounded-full bg-[#F4F5FA] dark:bg-[#1D202B] px-4 py-1.5 text-[12px] font-bold text-foreground hover:bg-[#000000] hover:text-white dark:hover:bg-[#A0FF83] dark:hover:text-[#000000] transition-colors duration-150 ease-[var(--ease-ui)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Kembali ke Paket Tryout
        </Link>

        {!validId ? (
          <EmptyState
            title="Paket tidak ditemukan"
            description="Tautan paket tryout tidak valid."
            actionLabel="Kembali ke Paket Tryout"
            onAction={() => navigate('/learn?tab=tryouts')}
          />
        ) : isLoading && !sampleMode ? (
          <TryoutDetailSkeleton />
        ) : isPkgError && !sampleMode ? (
          <QueryErrorState
            title="Gagal memuat paket tryout"
            description="Tidak dapat memuat detail paket tryout dari server. Periksa koneksi atau buka contoh paket."
            onRetry={() => {
              setSampleMode(false);
              void refetchPkg();
              void refetchLeaderboard();
            }}
            onLoadPreview={() => setSampleMode(true)}
            isRetrying={isFetchingPkg}
          />
        ) : !pkg ? (
          <EmptyState
            title="Paket tidak ditemukan"
            description="Paket tryout tidak tersedia atau sudah ditutup."
            actionLabel="Kembali ke Paket Tryout"
            onAction={() => navigate('/learn?tab=tryouts')}
          />
        ) : (
          <div className="space-y-7 animate-fade-up">
            {/* Ronas IT Orchid Pink / Mint Color-Blocked Tryout Hero */}
            <section
              className={cn(
                'rounded-[28px] p-6 sm:p-8 text-[#000000] shadow-[0_14px_34px_rgba(0,0,0,0.06)]',
                pkg.id % 2 === 0 ? 'bg-[#A0FF83]' : 'bg-[#ED9AFF]',
              )}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#000000] px-3.5 py-1 text-[11px] font-extrabold text-white">
                  {pkg.program.name}
                </span>
                <span
                  className={cn(
                    'rounded-full px-3.5 py-1 text-[11px] font-extrabold',
                    pkg.isFree
                      ? 'bg-white text-[#000000]'
                      : 'bg-[#8044FF] text-white',
                  )}
                >
                  {pkg.isFree ? 'Gratis' : 'Premium'}
                </span>
                <span className="rounded-full bg-white/75 px-3 py-1 text-[11px] font-bold text-[#000000]">
                  {pkg.isActive ? 'Sesi Aktif' : 'Nonaktif'}
                </span>
              </div>

              <h1 className="mt-3.5 font-display text-[23px] sm:text-[30px] font-extrabold leading-tight tracking-tight text-[#000000]">
                {pkg.title}
              </h1>

              <p className="mt-2 max-w-3xl text-[14px] leading-relaxed text-[#000000]/80">
                {pkg.description}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#000000]/15 pt-4">
                <div className="flex flex-wrap items-center gap-2.5 text-[12px]">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3.5 py-1.5 font-extrabold text-[#000000] tabular-nums">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    {pkg.totalDurationMinutes} Menit Total
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3.5 py-1.5 font-bold text-[#000000] tabular-nums">
                    <ListChecks className="h-4 w-4" aria-hidden="true" />
                    {pkg.subtests.length} Subtes
                  </span>
                  {(pkg.startTime || pkg.endTime) && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/60 px-3.5 py-1.5 font-semibold text-[#000000]/85 tabular-nums">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatDateTime(pkg.startTime)} s.d. {formatDateTime(pkg.endTime)}
                    </span>
                  )}
                </div>

                <Button
                  disabled={starting || !pkg.isActive}
                  onClick={() => void handleStart()}
                  className="h-12 rounded-full bg-[#000000] px-6 font-display text-[13.5px] font-extrabold text-white hover:bg-[#8044FF]"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  {starting ? 'Menyiapkan CBT…' : 'Mulai Simulasi CBT'}
                </Button>
              </div>
            </section>

            {/* Subtests Breakdown & Leaderboard */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-3.5">
                <div className="flex items-center gap-2.5">
                  <h2 className="font-display text-[18px] font-extrabold text-foreground tabular-nums">
                    Rincian Subtes ({pkg.subtests.length})
                  </h2>
                  <HighlighterScribble className="h-4 w-20" />
                </div>

                {pkg.subtests.length === 0 ? (
                  <EmptyState title="Belum ada subtes pada paket ini" />
                ) : (
                  <div className="space-y-2.5">
                    {pkg.subtests.map((sub, idx) => (
                      <div
                        key={sub.id}
                        className="flex items-center justify-between gap-3 rounded-[22px] border border-[#000000]/8 dark:border-border bg-[#F4F5FA] dark:bg-[#171922] px-4 py-3.5"
                      >
                        <div className="flex min-w-0 items-center gap-3.5">
                          <SubjectScribbleBadge
                            category={sub.subtestName}
                            seed={idx}
                          />
                          <div className="min-w-0">
                            <div className="truncate font-display text-[14px] font-extrabold text-foreground">
                              {sub.subtestName}
                            </div>
                            <div className="mt-0.5 text-[12px] font-medium text-muted-foreground tabular-nums">
                              Subtes #{idx + 1} · {sub.questionCount} butir soal
                            </div>
                          </div>
                        </div>

                        <span className="shrink-0 rounded-full bg-white dark:bg-[#232736] px-3 py-1 text-[11px] font-extrabold text-foreground tabular-nums">
                          {sub.durationMinutes} mnt
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Embedded Public Leaderboard */}
              <div className="space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="inline-flex items-center gap-2 font-display text-[18px] font-extrabold text-foreground">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#A0FF83] text-[#000000]">
                      <Trophy className="h-4 w-4" aria-hidden="true" />
                    </span>
                    Papan Peringkat
                  </h2>
                  <span className="rounded-full bg-[#F4F5FA] dark:bg-[#1D202B] px-3 py-1 text-[11px] font-bold text-foreground tabular-nums">
                    {leaderboard?.total ?? 0} peserta
                  </span>
                </div>

                {isLeaderboardLoading && !sampleMode ? (
                  <div
                    aria-hidden="true"
                    className="h-52 rounded-[24px] border border-[#000000]/10 dark:border-border bg-card p-5 space-y-3"
                  >
                    <div className="h-5 w-full rounded-lg bg-muted" />
                    <div className="h-5 w-5/6 rounded-lg bg-muted" />
                    <div className="h-5 w-4/5 rounded-lg bg-muted" />
                  </div>
                ) : isLeaderboardError && !sampleMode ? (
                  <QueryErrorState
                    title="Gagal memuat peringkat"
                    description="Papan peringkat belum dapat dimuat dari server."
                    onRetry={() => void refetchLeaderboard()}
                    onLoadPreview={() => setSampleMode(true)}
                    isRetrying={isFetchingLeaderboard}
                  />
                ) : !leaderboard?.data.length ? (
                  <EmptyState
                    title="Belum ada skor tercatat"
                    description="Kerjakan paket tryout ini untuk mencatatkan skormu di papan peringkat."
                  />
                ) : (
                  <div className="overflow-x-auto rounded-[24px] border-2 border-[#000000]/10 dark:border-border bg-card">
                    <table className="w-full text-left text-[12.5px]">
                      <thead className="border-b border-[#000000]/10 dark:border-border bg-[#F4F5FA] dark:bg-[#181B26] font-display text-[11px] font-extrabold text-foreground">
                        <tr>
                          <th className="px-4 py-3">Peringkat</th>
                          <th className="px-4 py-3">Pelajar</th>
                          <th className="px-4 py-3">Skor</th>
                          <th className="px-4 py-3 text-right">Durasi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#000000]/8 dark:divide-border">
                        {leaderboard.data.map((row) => {
                          const rankBadge =
                            row.rank === 1
                              ? 'bg-[#A0FF83] text-[#000000]'
                              : row.rank === 2
                                ? 'bg-[#ED9AFF] text-[#000000]'
                                : row.rank === 3
                                  ? 'bg-[#E9D5FF] text-[#000000]'
                                  : 'bg-[#F4F5FA] dark:bg-[#232736] text-foreground';
                          return (
                            <tr
                              key={row.attemptId}
                              className="hover:bg-[#F4F5FA]/60 dark:hover:bg-white/5"
                            >
                              <td className="px-4 py-3 tabular-nums">
                                <span
                                  className={cn(
                                    'inline-flex h-6 min-w-6 items-center justify-center rounded-full px-2 text-[11px] font-extrabold',
                                    rankBadge,
                                  )}
                                >
                                  #{row.rank}
                                </span>
                              </td>
                              <td className="px-4 py-3 font-bold text-foreground">
                                @{row.username}
                              </td>
                              <td className="px-4 py-3 font-display font-extrabold text-[#8044FF] dark:text-[#A0FF83] tabular-nums">
                                {row.totalScore}
                              </td>
                              <td className="px-4 py-3 text-right text-muted-foreground tabular-nums">
                                {formatDurationSeconds(row.durationSeconds)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
