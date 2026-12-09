import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Lock,
  MessageSquarePlus,
  X,
} from 'lucide-react';
import { courseService } from '@/services/course.service';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { useUi } from '@/contexts/UiContext';
import { getErrorMessage } from '@/lib/api';
import { MOCK_COURSE_DETAILS, MOCK_LESSONS } from '@/lib/mockFallback';
import { LessonBlockRenderer } from '@/components/LessonBlockRenderer';
import {
  Button,
  EmptyState,
  QueryErrorState,
} from '@/components/ui/Primitives';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';

function LessonPlayerSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Memuat konten materi…"
      className="space-y-6"
    >
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div className="h-6 w-36 rounded-full bg-muted" />
        <div className="h-9 w-44 rounded-full bg-muted" />
      </div>
      <div className="space-y-3">
        <div className="h-4 w-full rounded-lg bg-muted" />
        <div className="h-4 w-11/12 rounded-lg bg-muted" />
        <div className="h-4 w-4/5 rounded-lg bg-muted" />
      </div>
      <div className="h-48 w-full rounded-[24px] bg-muted" />
      <span className="sr-only">Memuat konten materi…</span>
    </div>
  );
}

/**
 * Distraction-free Split-Panel Student Notebook Lesson Reader.
 */
export function LessonPlayerPage() {
  const { courseSlug, lessonId } = useParams<{
    courseSlug: string;
    lessonId: string;
  }>();
  const numericLessonId = Number(lessonId);
  const validLessonId =
    Number.isInteger(numericLessonId) && numericLessonId > 0;
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const { openCreateDiscussion } = useUi();
  const queryClient = useQueryClient();
  const [completing, setCompleting] = useState(false);
  const [sampleEnabled, setSampleEnabled] = useState(false);

  const {
    data: apiCourse,
    refetch: refetchCourse,
  } = useQuery({
    queryKey: ['course', courseSlug],
    queryFn: () => courseService.getBySlug(courseSlug!),
    enabled: Boolean(courseSlug),
  });

  const {
    data: apiLesson,
    isLoading: lessonLoading,
    isError: lessonIsError,
    isFetching: lessonFetching,
    error: lessonError,
    refetch: refetchLesson,
  } = useQuery({
    queryKey: ['lesson', numericLessonId],
    queryFn: () => courseService.getLesson(numericLessonId),
    enabled: validLessonId,
  });

  const usingSample = sampleEnabled && !apiLesson;
  const fallbackCourse =
    (courseSlug && MOCK_COURSE_DETAILS[courseSlug]) ||
    Object.values(MOCK_COURSE_DETAILS)[0];
  const fallbackLesson =
    MOCK_LESSONS[numericLessonId] ??
    MOCK_LESSONS[fallbackCourse?.modules?.[0]?.lessons?.[0]?.id ?? 1001] ??
    Object.values(MOCK_LESSONS)[0];

  const course = apiCourse ?? (usingSample ? fallbackCourse : undefined);
  const lesson = apiLesson ?? (usingSample ? fallbackLesson : undefined);

  const { data: myProgressList } = useQuery({
    queryKey: ['course-my-progress', apiCourse?.id],
    queryFn: () => courseService.getCourseMyProgress(apiCourse!.id),
    enabled: Boolean(apiCourse?.id) && isAuthenticated && !usingSample,
  });

  const progressMap = new Map(
    (myProgressList ?? []).map((p) => [p.lessonId, p]),
  );
  const currentProgress = isAuthenticated
    ? progressMap.get(numericLessonId)
    : undefined;

  const flatLessons = course?.modules.flatMap((m) => m.lessons) ?? [];
  const resolvedLessonId = lesson?.id ?? numericLessonId;
  const currentIdx = flatLessons.findIndex((l) => l.id === resolvedLessonId);
  const prevLesson = currentIdx > 0 ? flatLessons[currentIdx - 1] : null;
  const nextLesson =
    currentIdx >= 0 && currentIdx < flatLessons.length - 1
      ? flatLessons[currentIdx + 1]
      : null;

  const syllabusLesson = flatLessons.find((l) => l.id === numericLessonId);
  const isPreviewFree =
    lesson?.isPreviewFree ?? syllabusLesson?.isPreviewFree ?? false;
  const isAccessLocked = Boolean(lesson && !isPreviewFree && !isAuthenticated);
  const canReadLesson = Boolean(lesson && (isPreviewFree || isAuthenticated));

  const loginRedirectUrl = `/login?redirect=${encodeURIComponent(location.pathname)}`;
  const courseBackHref = courseSlug
    ? `/courses/${courseSlug}`
    : '/learn?tab=courses';

  const isLessonNotFound =
    !validLessonId ||
    (axios.isAxiosError(lessonError) && lessonError.response?.status === 404);

  const handleComplete = async () => {
    if (!isAuthenticated) {
      toast.info(
        'Masuk diperlukan',
        'Masuk ke akunmu untuk menandai bab selesai dipelajari.',
      );
      navigate(loginRedirectUrl);
      return;
    }
    if (usingSample) {
      toast.info(
        'Data contoh offline aktif',
        'Hubungkan ke server untuk menyimpan progres belajarmu.',
      );
      return;
    }
    setCompleting(true);
    try {
      await courseService.completeLesson(numericLessonId);
      toast.success('Bab ditandai selesai');
      await queryClient.invalidateQueries({ queryKey: ['course-my-progress'] });
      await queryClient.invalidateQueries({ queryKey: ['course-progress'] });
    } catch (err) {
      toast.error('Gagal menandai selesai', getErrorMessage(err));
    } finally {
      setCompleting(false);
    }
  };

  const handleAskForum = () => {
    if (!lesson) return;
    if (!isAuthenticated) {
      toast.info(
        'Masuk diperlukan',
        'Silakan masuk terlebih dahulu untuk bertanya di forum.',
      );
      navigate(loginRedirectUrl);
      return;
    }
    openCreateDiscussion({
      category: 'COURSE_LESSON',
      lessonId: lesson.id,
      title: `Tanya bab: ${lesson.title}`,
    });
  };

  return (
    <div className="flex h-dvh flex-col bg-background overflow-hidden">
      {/* Minimal Distraction-Free Student Notebook Top Bar */}
      <header className="flex h-15 shrink-0 items-center justify-between gap-3 border-b border-[#000000]/10 dark:border-border bg-white dark:bg-[#151720] px-4 sm:px-6">
        <Link
          to={courseBackHref}
          aria-label="Kembali ke silabus kursus"
          title="Kembali ke silabus kursus"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F4F5FA] dark:bg-[#222634] text-foreground hover:bg-[#000000] hover:text-white dark:hover:bg-[#A0FF83] dark:hover:text-[#000000] transition-colors duration-150 ease-[var(--ease-ui)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </Link>

        <div className="min-w-0 text-center">
          <div className="truncate text-[11px] font-bold text-[#8044FF] dark:text-[#A0FF83]">
            {course?.title ?? 'Ruang Baca Materi'}
          </div>
          <h1 className="truncate font-display text-[14px] sm:text-[15px] font-extrabold text-foreground">
            {lesson?.title ?? (lessonLoading ? 'Memuat…' : 'Materi Belajar')}
          </h1>
        </div>

        <Button
          size="sm"
          disabled={
            completing ||
            currentProgress?.isCompleted ||
            !lesson ||
            isAccessLocked
          }
          onClick={() => void handleComplete()}
          className={cn(
            'h-9 shrink-0 rounded-full px-4 font-display text-[12px] font-extrabold',
            currentProgress?.isCompleted
              ? 'bg-[#A0FF83] text-[#000000] opacity-100 disabled:opacity-100'
              : 'bg-[#000000] text-white hover:bg-[#8044FF] dark:bg-[#8044FF]',
          )}
        >
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          {currentProgress?.isCompleted
            ? 'Selesai'
            : completing
              ? 'Menyimpan…'
              : 'Tandai Selesai'}
        </Button>
      </header>

      {/* Split Panel Body */}
      <div className="flex flex-1 min-h-0 flex-col lg:flex-row">
        {/* Left: Lesson Content Workspace */}
        <main
          id="main-content"
          className="flex-1 overflow-y-auto overscroll-contain bg-white dark:bg-[#11131A] px-4 sm:px-8 py-6 sm:py-8"
        >
          <div className="mx-auto max-w-3xl space-y-6">
            {lessonLoading && !lesson ? (
              <LessonPlayerSkeleton />
            ) : lessonIsError && !isLessonNotFound && !lesson ? (
              <QueryErrorState
                title="Gagal memuat bab materi"
                onRetry={() => {
                  void refetchLesson();
                  void refetchCourse();
                }}
                onLoadPreview={() => setSampleEnabled(true)}
                isRetrying={lessonFetching}
              />
            ) : !lesson ? (
              <EmptyState
                title="Bab materi tidak ditemukan"
                description="Materi yang kamu cari tidak tersedia atau sudah dipindahkan."
                action={
                  <Link
                    to={courseBackHref}
                    className={cn(
                      buttonVariants({ variant: 'default', size: 'sm' }),
                      'rounded-full bg-[#000000] px-5 font-extrabold text-white',
                    )}
                  >
                    Kembali ke Silabus
                  </Link>
                }
              />
            ) : isAccessLocked ? (
              <div className="animate-fade-up rounded-[28px] border-2 border-[#000000]/12 dark:border-border bg-[#F4F5FA] dark:bg-[#171922] p-7 sm:p-9 text-center space-y-4">
                <div
                  aria-hidden="true"
                  className="mx-auto flex h-13 w-13 items-center justify-center rounded-full bg-[#ED9AFF] text-[#000000]"
                >
                  <Lock className="h-5 w-5" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="font-display text-[20px] font-extrabold text-foreground">
                    Bab Khusus Pelajar Terdaftar
                  </h2>
                  <p className="mx-auto max-w-md text-[13.5px] leading-relaxed text-muted-foreground">
                    Bab &ldquo;{lesson.title}&rdquo; dapat dibaca penuh setelah masuk ke akun BelajarKita agar progres catatanmu tersimpan otomatis.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                  <Link
                    to={loginRedirectUrl}
                    className={cn(
                      buttonVariants({ variant: 'default', size: 'default' }),
                      'h-11 rounded-full bg-[#000000] px-6 font-display font-extrabold text-white hover:bg-[#8044FF]',
                    )}
                  >
                    Masuk untuk Membaca Bab
                  </Link>
                  <Link
                    to={courseBackHref}
                    className={cn(
                      buttonVariants({ variant: 'outline', size: 'default' }),
                      'h-11 rounded-full px-5 font-bold',
                    )}
                  >
                    Kembali ke Silabus
                  </Link>
                </div>
              </div>
            ) : canReadLesson ? (
              <div className="animate-fade-up space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#000000]/10 dark:border-border pb-4">
                  <div className="flex flex-wrap items-center gap-2 text-[12px]">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F5FA] dark:bg-[#1D202B] px-3.5 py-1 font-bold text-foreground tabular-nums">
                      <Clock className="h-3.5 w-3.5 text-[#8044FF] dark:text-[#A0FF83]" aria-hidden="true" />
                      Estimasi {lesson.estimatedReadMinutes} menit baca
                    </span>
                    {lesson.isPreviewFree && !isAuthenticated && (
                      <span className="rounded-full bg-[#A0FF83] px-3 py-1 text-[11px] font-extrabold text-[#000000]">
                        Bab Contoh Gratis
                      </span>
                    )}
                    {currentProgress?.isCompleted && (
                      <span className="rounded-full bg-[#A0FF83] px-3 py-1 text-[11px] font-extrabold text-[#000000]">
                        Sudah Dipelajari
                      </span>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleAskForum}
                    className="rounded-full bg-[#F4F5FA] dark:bg-[#1D202B] px-3.5 font-bold"
                  >
                    <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
                    Tanya Bab Ini di Forum
                  </Button>
                </div>

                <LessonBlockRenderer
                  lessonId={lesson.id}
                  blocks={lesson.blocks}
                  initialSecond={currentProgress?.lastWatchedSecond ?? 0}
                  canTrackProgress={isAuthenticated && !usingSample}
                  onProgressUpdated={() =>
                    void queryClient.invalidateQueries({
                      queryKey: ['course-my-progress'],
                    })
                  }
                />

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#000000]/10 dark:border-border pt-6">
                  {prevLesson ? (
                    <Link
                      to={`/courses/${courseSlug}/lessons/${prevLesson.id}`}
                      className={cn(
                        buttonVariants({ variant: 'outline', size: 'default' }),
                        'h-11 max-w-full sm:max-w-[48%] rounded-full px-4 font-bold',
                      )}
                    >
                      <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{prevLesson.title}</span>
                    </Link>
                  ) : (
                    <div />
                  )}

                  {nextLesson && (
                    <Link
                      to={`/courses/${courseSlug}/lessons/${nextLesson.id}`}
                      className={cn(
                        buttonVariants({ variant: 'default', size: 'default' }),
                        'h-11 max-w-full sm:max-w-[48%] rounded-full bg-[#000000] px-5 font-display font-extrabold text-white hover:bg-[#8044FF] dark:bg-[#8044FF]',
                      )}
                    >
                      <span className="truncate">{nextLesson.title}</span>
                      <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </main>

        {/* Right Inspector Panel: Course Curriculum Outline */}
        <aside className="w-full lg:w-[332px] shrink-0 border-t lg:border-t-0 lg:border-l border-[#000000]/10 dark:border-border bg-[#F4F5FA] dark:bg-[#161822] overflow-y-auto overscroll-contain p-4 space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-display text-[14px] font-extrabold text-foreground">
              Daftar Bab Kursus
            </h2>
            <span className="rounded-full bg-white dark:bg-[#232736] px-2.5 py-0.5 text-[11px] font-extrabold text-foreground tabular-nums">
              {flatLessons.length} bab
            </span>
          </div>

          <div className="space-y-3">
            {(course?.modules ?? []).map((mod, mIdx) => (
              <div
                key={mod.id}
                className="overflow-hidden rounded-[20px] border border-[#000000]/10 dark:border-border bg-white dark:bg-[#1B1E2A]"
              >
                <div className="border-b border-[#000000]/8 dark:border-border bg-[#E9D5FF]/50 dark:bg-[#232736] px-3.5 py-2.5 font-display text-[12px] font-extrabold text-foreground tabular-nums">
                  Modul {mIdx + 1}: {mod.title}
                </div>
                <div className="divide-y divide-[#000000]/6 dark:divide-border/60 p-1.5 space-y-1">
                  {mod.lessons.map((l) => {
                    const active = l.id === resolvedLessonId;
                    const done = isAuthenticated
                      ? progressMap.get(l.id)?.isCompleted
                      : false;
                    const lockedForGuest = !l.isPreviewFree && !isAuthenticated;

                    return (
                      <Link
                        key={l.id}
                        to={`/courses/${courseSlug}/lessons/${l.id}`}
                        className={cn(
                          'flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[12px] transition-colors duration-150 ease-[var(--ease-ui)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                          active
                            ? 'bg-[#000000] font-extrabold text-white dark:bg-[#A0FF83] dark:text-[#000000]'
                            : 'hover:bg-[#F4F5FA] dark:hover:bg-white/5 text-foreground font-medium',
                        )}
                      >
                        {lockedForGuest ? (
                          <Lock
                            className={cn(
                              'h-3.5 w-3.5 shrink-0',
                              active
                                ? 'text-white dark:text-[#000000]'
                                : 'text-muted-foreground',
                            )}
                            aria-hidden="true"
                          />
                        ) : (
                          <CheckCircle2
                            className={cn(
                              'h-3.5 w-3.5 shrink-0',
                              done
                                ? active
                                  ? 'text-[#A0FF83] dark:text-[#000000]'
                                  : 'text-[#10B981]'
                                : active
                                  ? 'text-white/70 dark:text-[#000000]/70'
                                  : 'text-muted-foreground/40',
                            )}
                            aria-hidden="true"
                          />
                        )}
                        <span className="flex-1 truncate">{l.title}</span>
                        {l.isPreviewFree && !isAuthenticated && (
                          <span
                            className={cn(
                              'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold',
                              active
                                ? 'bg-[#A0FF83] text-[#000000] dark:bg-[#000000] dark:text-white'
                                : 'bg-[#A0FF83] text-[#000000]',
                            )}
                          >
                            Gratis
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
