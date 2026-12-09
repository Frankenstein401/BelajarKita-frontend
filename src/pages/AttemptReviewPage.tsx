import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  MessageSquarePlus,
  Trophy,
  BookCheck,
} from 'lucide-react';
import { attemptService } from '@/services/tryout.service';
import { useUi } from '@/contexts/UiContext';
import { getErrorMessage } from '@/lib/api';
import { formatDateTime } from '@/lib/format';
import { AppShell } from '@/components/AppShell';
import { HighlighterScribble } from '@/components/NotebookDoodles';
import {
  Button,
  EmptyState,
  QueryErrorState,
} from '@/components/ui/Primitives';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';

function AttemptReviewSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Memuat hasil & pembahasan…"
      className="space-y-6"
    >
      <div
        aria-hidden="true"
        className="rounded-[26px] border border-border bg-card p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-[220px] flex-1 space-y-2.5">
            <div className="h-6 w-24 rounded-full bg-muted" />
            <div className="h-7 w-2/3 rounded-lg bg-muted" />
            <div className="h-4 w-48 rounded-lg bg-muted" />
          </div>
          <div className="grid w-full sm:w-auto grid-cols-3 gap-3">
            <div className="h-18 w-24 rounded-2xl bg-muted" />
            <div className="h-18 w-24 rounded-2xl bg-muted" />
            <div className="h-18 w-24 rounded-2xl bg-muted" />
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="space-y-4">
        <div className="h-6 w-56 rounded-lg bg-muted" />
        <div className="h-56 rounded-[24px] border border-border bg-card p-6 space-y-3">
          <div className="h-5 w-32 rounded-full bg-muted" />
          <div className="h-4 w-full rounded bg-muted" />
          <div className="h-11 w-full rounded-xl bg-muted" />
          <div className="h-11 w-full rounded-xl bg-muted" />
        </div>
      </div>
      <p className="sr-only">Memuat hasil &amp; pembahasan…</p>
    </div>
  );
}

export function AttemptReviewPage() {
  const { id } = useParams<{ id: string }>();
  const attemptId = Number(id);
  const validId = Number.isFinite(attemptId) && attemptId > 0;
  const navigate = useNavigate();
  const { openCreateDiscussion } = useUi();

  const {
    data: review,
    isLoading,
    isError,
    error,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ['attempt-review', attemptId],
    queryFn: () => attemptService.getReview(attemptId),
    enabled: validId,
  });

  return (
    <AppShell title="Evaluasi & Pembahasan Tryout">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-5 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/learn?tab=attempts"
            className="inline-flex min-h-[38px] items-center gap-2 rounded-full bg-[#F4F5FA] dark:bg-[#1D202B] px-4 py-1.5 text-[12px] font-bold text-foreground hover:bg-[#000000] hover:text-white dark:hover:bg-[#A0FF83] dark:hover:text-[#000000] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Kembali ke Riwayat Tryout
          </Link>

          {review && (
            <Link
              to={`/tryouts/${review.packageId}`}
              className={cn(
                buttonVariants({ variant: 'outline', size: 'sm' }),
                'h-9 rounded-full px-4 text-[12px] font-bold',
              )}
            >
              <Trophy className="h-3.5 w-3.5 text-[#8044FF] dark:text-[#A0FF83]" aria-hidden="true" />
              Lihat Papan Peringkat
            </Link>
          )}
        </div>

        {!validId ? (
          <EmptyState
            title="Hasil evaluasi tidak ditemukan"
            description="Tautan evaluasi tryout tidak valid."
            actionLabel="Kembali ke Riwayat Tryout"
            onAction={() => navigate('/learn?tab=attempts')}
          />
        ) : isLoading ? (
          <AttemptReviewSkeleton />
        ) : isError ? (
          <QueryErrorState
            title="Gagal memuat pembahasan"
            description={getErrorMessage(
              error,
              'Pastikan lembar jawaban sudah dikumpulkan atau kamu masuk sebagai pemilik sesi ini.',
            )}
            onRetry={() => void refetch()}
            isRetrying={isFetching}
          />
        ) : !review ? (
          <EmptyState
            title="Pembahasan belum tersedia"
            description="Pastikan sesi tryout ini sudah selesai dikumpulkan."
          />
        ) : (
          <div className="space-y-7 animate-fade-up">
            {/* Student Notebook Score Summary Card */}
            <section className="rounded-[28px] border-2 border-[#000000]/12 dark:border-border bg-card p-6 sm:p-7 shadow-[0_12px_32px_rgba(0,0,0,0.04)]">
              <div className="flex flex-wrap items-center justify-between gap-5">
                <div className="space-y-1.5">
                  <span className="inline-flex items-center rounded-full bg-[#A0FF83] px-3 py-1 text-[11px] font-extrabold text-[#000000]">
                    Selesai Dievaluasi
                  </span>
                  <h1 className="font-display text-[22px] sm:text-[26px] font-extrabold leading-tight tracking-tight text-foreground">
                    {review.tryoutPackage.title}
                  </h1>
                  <p className="text-[12.5px] font-medium text-muted-foreground tabular-nums">
                    Dikumpulkan pada {formatDateTime(review.finishedAt)}
                  </p>
                </div>

                <div className="grid w-full sm:w-auto grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-2xl bg-[#8044FF] px-4 py-3 text-white">
                    <div className="text-[11px] font-bold text-white/85">
                      Skor Total
                    </div>
                    <div className="mt-0.5 font-display text-[22px] font-extrabold tabular-nums">
                      {review.totalScore}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[#A0FF83] px-4 py-3 text-[#000000]">
                    <div className="text-[11px] font-bold text-[#000000]/80">
                      Benar
                    </div>
                    <div className="mt-0.5 font-display text-[22px] font-extrabold tabular-nums">
                      {review.totalCorrect}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[#ED9AFF] px-4 py-3 text-[#000000]">
                    <div className="text-[11px] font-bold text-[#000000]/80">
                      Salah
                    </div>
                    <div className="mt-0.5 font-display text-[22px] font-extrabold tabular-nums">
                      {review.totalWrong}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Answer Breakdown */}
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <h2 className="font-display text-[18px] font-extrabold text-foreground tabular-nums">
                  Pembahasan Per Butir Soal ({review.answers.length})
                </h2>
                <HighlighterScribble className="h-4 w-20" />
              </div>

              {review.answers.length === 0 ? (
                <EmptyState title="Belum ada jawaban tersimpan pada sesi ini" />
              ) : (
                review.answers.map((ans, idx) => (
                  <article
                    key={ans.id}
                    className="rounded-[24px] border-2 border-[#000000]/10 dark:border-border bg-card p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-[#000000] px-2.5 font-display text-[12px] font-extrabold text-white dark:bg-white dark:text-[#000000] tabular-nums">
                          #{idx + 1}
                        </span>
                        {ans.isCorrect ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#A0FF83] px-3 py-1 text-[11px] font-extrabold text-[#000000] tabular-nums">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Benar (+{ans.question.difficultyWeight})
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-destructive/15 px-3 py-1 text-[11px] font-extrabold text-destructive">
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            Kurang Tepat
                          </span>
                        )}
                        {ans.selectedOptionId === null && (
                          <span className="rounded-full bg-[#F4F5FA] dark:bg-[#232736] px-3 py-1 text-[11px] font-bold text-muted-foreground">
                            Tidak dijawab
                          </span>
                        )}
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          openCreateDiscussion({
                            category: 'TRYOUT_QUESTION',
                            tryoutQuestionId: ans.questionId,
                            title: `Diskusi soal tryout #${ans.questionId}`,
                          })
                        }
                        className="rounded-full bg-[#F4F5FA] dark:bg-[#1D202B] px-3.5 font-bold"
                      >
                        <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
                        Tanya Soal Ini di Forum
                      </Button>
                    </div>

                    <div className="space-y-3">
                      <p className="text-[14.5px] leading-relaxed text-foreground whitespace-pre-wrap">
                        {ans.question.questionText}
                      </p>

                      {ans.question.imageUrl && (
                        <img
                          src={ans.question.imageUrl}
                          alt={`Diagram soal ${idx + 1}`}
                          width={640}
                          height={360}
                          className="h-auto max-h-72 w-auto max-w-full rounded-2xl border border-[#000000]/12 bg-white p-2 object-contain"
                        />
                      )}
                    </div>

                    <div className="space-y-2">
                      {ans.question.options.map((opt) => {
                        const isSelected = ans.selectedOptionId === opt.id;
                        return (
                          <div
                            key={opt.id}
                            className={cn(
                              'flex items-start justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-[13.5px]',
                              opt.isCorrect
                                ? 'border-[#000000] dark:border-[#A0FF83] bg-[#A0FF83]/25 dark:bg-[#A0FF83]/12'
                                : isSelected
                                  ? 'border-destructive/60 bg-destructive/10'
                                  : 'border-[#000000]/8 dark:border-border bg-card',
                            )}
                          >
                            <div className="flex min-w-0 flex-1 items-start gap-2.5">
                              <span className="shrink-0 font-display font-extrabold text-foreground tabular-nums">
                                {opt.optionLabel}.
                              </span>
                              <div className="min-w-0 flex-1 space-y-2">
                                <span className="block whitespace-pre-wrap text-foreground">
                                  {opt.optionText}
                                </span>
                                {opt.imageUrl && (
                                  <img
                                    src={opt.imageUrl}
                                    alt={`Opsi ${opt.optionLabel}`}
                                    width={320}
                                    height={180}
                                    className="h-auto max-h-40 w-auto max-w-full rounded-xl border border-border bg-white p-1.5 object-contain"
                                  />
                                )}
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-1.5">
                              {isSelected && (
                                <span
                                  className={cn(
                                    'rounded-full px-2.5 py-0.5 text-[10px] font-extrabold',
                                    opt.isCorrect
                                      ? 'bg-[#000000] text-white'
                                      : 'bg-destructive text-white',
                                  )}
                                >
                                  Pilihanmu
                                </span>
                              )}
                              {opt.isCorrect && (
                                <span className="rounded-full bg-[#A0FF83] px-2.5 py-0.5 text-[10px] font-extrabold text-[#000000]">
                                  Kunci
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {ans.question.explanationText && (
                      <div className="rounded-2xl border border-[#8044FF]/25 bg-[#F4F5FA] dark:bg-[#191C26] p-4 text-[13px]">
                        <div className="mb-1.5 inline-flex items-center gap-1.5 font-display text-[12px] font-extrabold text-[#8044FF] dark:text-[#A0FF83]">
                          <BookCheck className="h-4 w-4" aria-hidden="true" />
                          Langkah Pembahasan
                        </div>
                        <p className="whitespace-pre-wrap leading-relaxed text-foreground/90">
                          {ans.question.explanationText}
                        </p>
                      </div>
                    )}
                  </article>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
