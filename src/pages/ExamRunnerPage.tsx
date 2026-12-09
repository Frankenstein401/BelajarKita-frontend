import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  X,
  Clock,
  ChevronLeft,
  ChevronRight,
  Flag,
  Eraser,
  CheckCircle2,
  Send,
} from 'lucide-react';
import { useCbtExam } from '@/hooks/useCbtExam';
import { useToast } from '@/contexts/ToastContext';
import { formatCountdown } from '@/lib/format';
import {
  Button,
  EmptyState,
  Modal,
  QueryErrorState,
  Switch,
} from '@/components/ui/Primitives';
import { cn } from '@/lib/cn';
import type { QuestionType } from '@/types/api';

function formatQuestionTypeLabel(type: QuestionType): string {
  switch (type) {
    case 'MULTIPLE_CHOICE':
      return 'Pilihan Ganda';
    case 'COMPLEX_MULTIPLE_CHOICE':
      return 'Pilihan Ganda Kompleks';
    case 'ESSAY':
      return 'Esai';
    default:
      return type;
  }
}

/**
 * Distraction-free Split-Panel Student Notebook CBT Exam Runner.
 */
export function ExamRunnerPage() {
  const { id } = useParams<{ id: string }>();
  const attemptId = Number(id);
  const navigate = useNavigate();
  const toast = useToast();

  const [activeSubtestIdx, setActiveSubtestIdx] = useState(0);
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);

  const {
    exam,
    answers,
    secondsLeft,
    loading,
    error,
    savingQuestionId,
    saveError,
    submitting,
    saveAnswerDebounced,
    submitExam,
    reload,
  } = useCbtExam(attemptId, () => {
    toast.info('Waktu ujian telah berakhir. Jawabanmu dikumpulkan otomatis.');
    navigate(`/attempts/${attemptId}/review`, { replace: true });
  });

  // Mandatory R2: warn user before leaving/reloading during an active CBT exam
  useEffect(() => {
    if (exam?.status !== 'ONGOING') return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [exam?.status]);

  const subtests = exam?.subtests ?? [];
  const activeSubtest = subtests[activeSubtestIdx];
  const questions = activeSubtest?.questions ?? [];
  const currentQuestion = questions[activeQuestionIdx];

  const stats = useMemo(() => {
    const allQuestions = subtests.flatMap((s) => s.questions);
    let answered = 0;
    let doubtful = 0;
    for (const q of allQuestions) {
      const a = answers[q.id];
      if (a?.selectedOptionId) answered++;
      if (a?.isDoubtful) doubtful++;
    }
    return {
      total: allQuestions.length,
      answered,
      doubtful,
      unanswered: Math.max(0, allQuestions.length - answered),
    };
  }, [subtests, answers]);

  const handleSelectOption = (questionId: number, optionId: number) => {
    const prev = answers[questionId];
    saveAnswerDebounced({
      questionId,
      selectedOptionId: optionId,
      isDoubtful: prev?.isDoubtful ?? false,
    });
  };

  const handleClearOption = (questionId: number) => {
    const prev = answers[questionId];
    saveAnswerDebounced(
      {
        questionId,
        selectedOptionId: null,
        isDoubtful: prev?.isDoubtful ?? false,
      },
      100,
    );
  };

  const handleToggleDoubtful = (questionId: number, nextDoubtful: boolean) => {
    const prev = answers[questionId];
    saveAnswerDebounced(
      {
        questionId,
        selectedOptionId: prev?.selectedOptionId ?? null,
        isDoubtful: nextDoubtful,
      },
      150,
    );
  };

  const handleFinalSubmit = async () => {
    const res = await submitExam();
    if (res) {
      setConfirmSubmitOpen(false);
      toast.success('Tryout berhasil dikumpulkan');
      navigate(`/attempts/${attemptId}/review`, { replace: true });
    }
  };

  if (loading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex h-dvh flex-col bg-background overflow-hidden"
      >
        <div className="flex h-15 shrink-0 items-center justify-between border-b border-border bg-card px-4 sm:px-6">
          <div className="h-9 w-9 rounded-full bg-muted" aria-hidden="true" />
          <span className="font-display text-[13px] font-bold text-muted-foreground">
            Menyiapkan lembar ujian CBT…
          </span>
          <div className="h-9 w-28 rounded-full bg-muted" aria-hidden="true" />
        </div>
        <div aria-hidden="true" className="flex flex-1 min-h-0 flex-col lg:flex-row">
          <div className="flex-1 bg-card px-4 sm:px-8 py-6">
            <div className="mx-auto max-w-3xl space-y-4">
              <div className="h-7 w-48 rounded-full bg-muted" />
              <div className="h-24 w-full rounded-2xl bg-muted" />
              <div className="space-y-2.5 pt-2">
                <div className="h-14 w-full rounded-[20px] bg-muted" />
                <div className="h-14 w-full rounded-[20px] bg-muted" />
                <div className="h-14 w-full rounded-[20px] bg-muted" />
                <div className="h-14 w-full rounded-[20px] bg-muted" />
              </div>
            </div>
          </div>
          <div className="w-full lg:w-[348px] shrink-0 border-t lg:border-t-0 lg:border-l border-border bg-[#F4F5FA] dark:bg-[#151720] p-4 sm:p-5 space-y-4">
            <div className="h-28 rounded-[22px] bg-card" />
            <div className="h-44 rounded-[22px] bg-card" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !exam) {
    return (
      <div className="flex min-h-dvh items-center justify-center p-6 bg-background">
        <div className="w-full max-w-lg space-y-3">
          <QueryErrorState
            title="Gagal memuat sesi ujian"
            description={error ?? 'Sesi ujian tidak dapat dimuat dari server.'}
            onRetry={reload}
          />
          <div className="flex justify-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/learn?tab=attempts')}
              className="rounded-full"
            >
              Kembali ke Riwayat Tryout
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (exam.status !== 'ONGOING') {
    return (
      <div className="flex min-h-dvh items-center justify-center p-6 bg-background">
        <EmptyState
          title="Sesi Ujian Telah Selesai"
          description="Lembar jawaban tryout ini sudah dikumpulkan. Kamu bisa langsung mempelajari pembahasannya."
          action={
            <Button
              onClick={() => navigate(`/attempts/${attemptId}/review`)}
              className="rounded-full bg-[#000000] px-6 font-display font-extrabold text-white hover:bg-[#8044FF]"
            >
              Lihat Skor &amp; Pembahasan
            </Button>
          }
        />
      </div>
    );
  }

  const currentAns = currentQuestion ? answers[currentQuestion.id] : undefined;

  return (
    <div className="flex h-dvh flex-col bg-background overflow-hidden">
      {/* Top Distraction-Free CBT Header */}
      <header className="flex h-15 shrink-0 items-center justify-between gap-3 border-b border-[#000000]/10 dark:border-border bg-white dark:bg-[#151720] px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(`/tryouts/${exam.packageId}`)}
            title="Keluar sementara (waktu tetap berjalan)"
            aria-label="Keluar sementara ke halaman detail paket tryout"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F4F5FA] dark:bg-[#232736] text-foreground hover:bg-[#000000] hover:text-white cursor-pointer transition-colors duration-150 ease-[var(--ease-ui)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
          <div className="min-w-0 lg:hidden">
            <h1 className="truncate font-display text-[13px] font-extrabold text-foreground">
              {exam.tryoutPackage.title}
            </h1>
            <p className="truncate text-[11px] font-medium text-muted-foreground">
              {activeSubtest?.subtestName ?? 'Subtes'}
            </p>
          </div>
        </div>

        <div className="hidden lg:flex min-w-0 max-w-md flex-col items-center text-center">
          <h1 className="w-full truncate font-display text-[14px] font-extrabold text-foreground">
            {exam.tryoutPackage.title}
          </h1>
          <p className="w-full truncate text-[11px] font-bold text-[#8044FF] dark:text-[#A0FF83]">
            {activeSubtest?.subtestName ?? 'Subtes'}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <div
            aria-label={`Sisa waktu ${formatCountdown(secondsLeft)}`}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-display text-[13px] font-extrabold tabular-nums',
              secondsLeft <= 300
                ? 'bg-destructive/15 text-destructive ring-1 ring-destructive/40'
                : 'bg-[#F4F5FA] dark:bg-[#232736] text-foreground',
            )}
          >
            <Clock className="h-4 w-4" aria-hidden="true" />
            {formatCountdown(secondsLeft)}
          </div>

          <Button
            size="sm"
            disabled={submitting}
            onClick={() => setConfirmSubmitOpen(true)}
            className="h-9 rounded-full bg-[#000000] px-4 font-display text-[12px] font-extrabold text-white hover:bg-[#8044FF] dark:bg-[#A0FF83] dark:text-[#000000]"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Kumpulkan</span>
            <span className="sm:hidden">Submit</span>
          </Button>
        </div>
      </header>

      {/* Split Panel Body */}
      <div className="flex flex-1 min-h-0 flex-col lg:flex-row">
        {/* Left: Active Question */}
        <main className="flex-1 overflow-y-auto overscroll-contain bg-white dark:bg-[#11131A] px-4 sm:px-8 py-6">
          {!currentQuestion ? (
            <EmptyState title="Subtes ini belum memiliki soal" />
          ) : (
            <div className="mx-auto max-w-3xl space-y-5 animate-fade-up">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#000000]/10 dark:border-border pb-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#8044FF] px-3.5 py-1 font-display text-[12px] font-extrabold text-white tabular-nums">
                    Soal {activeQuestionIdx + 1} / {questions.length}
                  </span>
                  <span className="rounded-full bg-[#F4F5FA] dark:bg-[#1D202B] px-3 py-1 text-[11px] font-bold text-foreground">
                    {formatQuestionTypeLabel(currentQuestion.questionType)}
                  </span>
                  <span className="text-[12px] font-semibold text-muted-foreground tabular-nums">
                    Bobot {currentQuestion.difficultyWeight}
                  </span>
                </div>

                <div
                  aria-live="polite"
                  className="text-[12px]"
                >
                  {savingQuestionId === currentQuestion.id ? (
                    <span className="font-bold text-[#8044FF] dark:text-[#A0FF83]">
                      Menyimpan jawaban…
                    </span>
                  ) : saveError ? (
                    <span className="font-bold text-destructive">
                      {saveError}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#A0FF83]/45 px-2.5 py-0.5 text-[11px] font-extrabold text-foreground">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Tersimpan
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-[15px] leading-relaxed text-foreground whitespace-pre-wrap">
                  {currentQuestion.questionText}
                </p>

                {currentQuestion.imageUrl && (
                  <img
                    src={currentQuestion.imageUrl}
                    alt={`Diagram soal ${activeQuestionIdx + 1}`}
                    width={640}
                    height={360}
                    className="h-auto max-h-72 w-auto max-w-full rounded-2xl border border-[#000000]/12 bg-white p-2 object-contain"
                  />
                )}
              </div>

              {/* Options List */}
              <div className="space-y-2.5 pt-2">
                {currentQuestion.options.map((opt) => {
                  const selected = currentAns?.selectedOptionId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        handleSelectOption(currentQuestion.id, opt.id)
                      }
                      className={cn(
                        'flex w-full items-start gap-3.5 rounded-[20px] border-2 p-4 text-left cursor-pointer transition-[border-color,background-color,color,transform] duration-150 ease-[var(--ease-ui)] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        selected
                          ? 'border-[#8044FF] bg-[#8044FF]/10 dark:bg-[#8044FF]/20'
                          : 'border-[#000000]/10 dark:border-border bg-card hover:bg-[#F4F5FA] dark:hover:bg-[#191C26]',
                      )}
                    >
                      <span
                        className={cn(
                          'flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-display text-[12px] font-extrabold tabular-nums',
                          selected
                            ? 'bg-[#8044FF] text-white'
                            : 'bg-[#F4F5FA] dark:bg-[#232736] text-foreground',
                        )}
                      >
                        {opt.optionLabel}
                      </span>
                      <div className="min-w-0 flex-1 space-y-2 pt-0.5">
                        <p className="text-[13.5px] leading-snug text-foreground whitespace-pre-wrap">
                          {opt.optionText}
                        </p>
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
                    </button>
                  );
                })}
              </div>

              {/* Actions Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#000000]/10 dark:border-border pt-5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!currentAns?.selectedOptionId}
                    onClick={() => handleClearOption(currentQuestion.id)}
                    className="rounded-full px-3.5 font-bold"
                  >
                    <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                    Hapus Pilihan
                  </Button>

                  <div className="flex items-center gap-2 rounded-full border border-[#000000]/10 dark:border-border bg-[#F4F5FA] dark:bg-[#1D202B] px-3.5 py-1.5">
                    <Flag
                      className="h-3.5 w-3.5 text-[#8044FF] dark:text-[#ED9AFF]"
                      aria-hidden="true"
                    />
                    <label
                      htmlFor="doubtful-toggle"
                      className="cursor-pointer select-none text-[12px] font-bold text-foreground"
                    >
                      Ragu-ragu
                    </label>
                    <Switch
                      id="doubtful-toggle"
                      checked={Boolean(currentAns?.isDoubtful)}
                      onCheckedChange={(next) =>
                        handleToggleDoubtful(currentQuestion.id, next)
                      }
                      label="Tandai ragu-ragu"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={activeQuestionIdx === 0 && activeSubtestIdx === 0}
                    onClick={() => {
                      if (activeQuestionIdx > 0) {
                        setActiveQuestionIdx((i) => i - 1);
                      } else if (activeSubtestIdx > 0) {
                        const prevSub = subtests[activeSubtestIdx - 1];
                        setActiveSubtestIdx((s) => s - 1);
                        setActiveQuestionIdx(
                          Math.max(0, prevSub.questions.length - 1),
                        );
                      }
                    }}
                    className="rounded-full px-4 font-bold"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    Sebelumnya
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    disabled={
                      activeSubtestIdx === subtests.length - 1 &&
                      activeQuestionIdx === questions.length - 1
                    }
                    onClick={() => {
                      if (activeQuestionIdx < questions.length - 1) {
                        setActiveQuestionIdx((i) => i + 1);
                      } else if (activeSubtestIdx < subtests.length - 1) {
                        setActiveSubtestIdx((s) => s + 1);
                        setActiveQuestionIdx(0);
                      }
                    }}
                    className="rounded-full bg-[#000000] px-4 font-display font-extrabold text-white hover:bg-[#8044FF] dark:bg-[#8044FF]"
                  >
                    Selanjutnya
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Right Inspector Panel: Summary, Subtest Selector & Question Navigator */}
        <aside className="w-full lg:w-[348px] shrink-0 border-t lg:border-t-0 lg:border-l border-[#000000]/10 dark:border-border bg-[#F4F5FA] dark:bg-[#151720] overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-4">
          <div className="rounded-[22px] border border-[#000000]/10 dark:border-border bg-white dark:bg-[#1B1E2A] p-4 space-y-3">
            <h2 className="font-display text-[13px] font-extrabold text-foreground">
              Ringkasan Lembar Jawaban
            </h2>
            <div className="grid grid-cols-3 gap-2 text-center text-[12px]">
              <div className="rounded-2xl bg-[#A0FF83] p-2.5 text-[#000000]">
                <div className="font-display text-[17px] font-extrabold tabular-nums">
                  {stats.answered}
                </div>
                <div className="text-[11px] font-bold">Terjawab</div>
              </div>
              <div className="rounded-2xl bg-[#ED9AFF] p-2.5 text-[#000000]">
                <div className="font-display text-[17px] font-extrabold tabular-nums">
                  {stats.doubtful}
                </div>
                <div className="text-[11px] font-bold">Ragu</div>
              </div>
              <div className="rounded-2xl bg-[#F4F5FA] dark:bg-[#232736] p-2.5 text-foreground">
                <div className="font-display text-[17px] font-extrabold tabular-nums">
                  {stats.unanswered}
                </div>
                <div className="text-[11px] font-semibold text-muted-foreground">
                  Kosong
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-[22px] border border-[#000000]/10 dark:border-border bg-white dark:bg-[#1B1E2A] p-4 space-y-2.5">
            <h3 className="font-display text-[13px] font-extrabold text-foreground">
              Pilih Subtes
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {subtests.map((sub, idx) => (
                <button
                  key={sub.id}
                  type="button"
                  aria-pressed={idx === activeSubtestIdx}
                  onClick={() => {
                    setActiveSubtestIdx(idx);
                    setActiveQuestionIdx(0);
                  }}
                  className={cn(
                    'rounded-full px-3 py-1.5 text-[12px] font-extrabold cursor-pointer transition-colors duration-150 ease-[var(--ease-ui)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    idx === activeSubtestIdx
                      ? 'bg-[#000000] text-white dark:bg-[#A0FF83] dark:text-[#000000]'
                      : 'bg-[#F4F5FA] dark:bg-[#232736] text-foreground/80 hover:text-foreground',
                  )}
                >
                  {sub.subtestName}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-[22px] border border-[#000000]/10 dark:border-border bg-white dark:bg-[#1B1E2A] p-4 space-y-3">
            <h3 className="font-display text-[13px] font-extrabold text-foreground tabular-nums">
              Nomor Soal ({questions.length})
            </h3>
            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const ans = answers[q.id];
                const isActive = idx === activeQuestionIdx;
                const isDoubtful = ans?.isDoubtful;
                const isAnswered = Boolean(ans?.selectedOptionId);

                return (
                  <button
                    key={q.id}
                    type="button"
                    aria-current={isActive ? 'step' : undefined}
                    aria-label={`Soal ${idx + 1}${
                      isDoubtful
                        ? ', ditandai ragu-ragu'
                        : isAnswered
                          ? ', sudah terjawab'
                          : ', belum dijawab'
                    }`}
                    onClick={() => setActiveQuestionIdx(idx)}
                    className={cn(
                      'h-10 rounded-xl border font-display text-[12px] font-extrabold tabular-nums cursor-pointer transition-[border-color,background-color,color,transform] duration-150 ease-[var(--ease-ui)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      isActive && 'ring-2 ring-[#8044FF] ring-offset-2',
                      isDoubtful
                        ? 'border-[#000000]/20 bg-[#ED9AFF] text-[#000000]'
                        : isAnswered
                          ? 'border-[#000000]/20 bg-[#A0FF83] text-[#000000]'
                          : 'border-[#000000]/12 dark:border-border bg-[#F4F5FA] dark:bg-[#232736] text-foreground hover:bg-[#E9D5FF]/50',
                    )}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      <Modal
        open={confirmSubmitOpen}
        onClose={() => setConfirmSubmitOpen(false)}
        title="Kumpulkan Lembar Jawaban Tryout?"
        description="Setelah dikumpulkan, jawaban tidak dapat diubah lagi dan skor evaluasi akan langsung dihitung."
      >
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#000000]/10 dark:border-border bg-[#F4F5FA] dark:bg-[#181B26] p-4 text-[13px] space-y-2.5">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Butir Soal</span>
              <span className="font-extrabold text-foreground tabular-nums">
                {stats.total}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Sudah Terjawab</span>
              <span className="rounded-full bg-[#A0FF83] px-2.5 py-0.5 text-[11px] font-extrabold text-[#000000] tabular-nums">
                {stats.answered}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Ditandai Ragu-ragu</span>
              <span className="rounded-full bg-[#ED9AFF] px-2.5 py-0.5 text-[11px] font-extrabold text-[#000000] tabular-nums">
                {stats.doubtful}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Masih Kosong</span>
              <span className="font-extrabold text-foreground tabular-nums">
                {stats.unanswered}
              </span>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setConfirmSubmitOpen(false)}
              className="rounded-full px-4 font-bold"
            >
              Periksa Kembali
            </Button>
            <Button
              disabled={submitting}
              onClick={() => void handleFinalSubmit()}
              className="rounded-full bg-[#000000] px-5 font-display font-extrabold text-white hover:bg-[#8044FF] dark:bg-[#8044FF]"
            >
              {submitting ? 'Memproses…' : 'Ya, Kumpulkan Sekarang'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
