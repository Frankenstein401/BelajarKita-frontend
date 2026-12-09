import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Lock,
  PlayCircle,
} from 'lucide-react';
import { courseService } from '@/services/course.service';
import { useAuth } from '@/contexts/AuthContext';
import { MOCK_COURSE_DETAILS } from '@/lib/mockFallback';
import type { CourseDetail } from '@/types/api';
import { AppShell } from '@/components/AppShell';
import {
  HighlighterScribble,
  SubjectScribbleBadge,
} from '@/components/NotebookDoodles';
import { ProgressRing } from '@/components/ProgressRing';
import { TrenningIllustration } from '@/components/TrenningIllustration';
import { Badge, EmptyState, QueryErrorState } from '@/components/ui/Primitives';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';

function CourseDetailSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Memuat detail kursus…"
      className="space-y-6"
    >
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="grid grid-cols-1 md:grid-cols-3">
          <div className="h-44 md:h-56 bg-muted" />
          <div className="md:col-span-2 p-5 sm:p-6 space-y-4">
            <div className="flex gap-2">
              <div className="h-5 w-16 rounded-full bg-muted" />
              <div className="h-5 w-20 rounded-full bg-muted" />
              <div className="h-5 w-16 rounded-full bg-muted" />
            </div>
            <div className="h-6 w-3/4 rounded-md bg-muted" />
            <div className="h-4 w-full rounded-md bg-muted" />
            <div className="h-4 w-5/6 rounded-md bg-muted" />
            <div className="pt-3 border-t border-border flex items-center justify-between">
              <div className="h-9 w-40 rounded-lg bg-muted" />
              <div className="h-9 w-32 rounded-xl bg-muted" />
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="h-5 w-52 rounded-md bg-muted" />
        {[1, 2].map((item) => (
          <div
            key={item}
            className="overflow-hidden rounded-xl border border-border bg-card"
          >
            <div className="h-12 border-b border-border bg-muted/50 px-4" />
            <div className="divide-y divide-border/70">
              <div className="h-14 px-4 py-3 flex items-center justify-between">
                <div className="h-4 w-2/3 rounded-md bg-muted" />
                <div className="h-5 w-24 rounded-full bg-muted" />
              </div>
              <div className="h-14 px-4 py-3 flex items-center justify-between">
                <div className="h-4 w-1/2 rounded-md bg-muted" />
                <div className="h-5 w-24 rounded-full bg-muted" />
              </div>
            </div>
          </div>
        ))}
      </div>
      <span className="sr-only">Memuat detail kursus…</span>
    </div>
  );
}

export function CourseDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const [previewCourse, setPreviewCourse] = useState<CourseDetail | null>(null);

  useEffect(() => {
    setPreviewCourse(null);
  }, [slug]);

  const {
    data: apiCourse,
    isLoading,
    isError,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: ['course', slug],
    queryFn: () => courseService.getBySlug(slug!),
    enabled: Boolean(slug),
  });

  const usingPreview = !apiCourse && Boolean(previewCourse);
  const course = apiCourse ?? previewCourse;

  const { data: progress } = useQuery({
    queryKey: ['course-progress', apiCourse?.id],
    queryFn: () => courseService.getCourseProgress(apiCourse!.id),
    enabled: Boolean(apiCourse?.id) && isAuthenticated && !usingPreview,
  });

  const { data: lessonProgressList } = useQuery({
    queryKey: ['course-my-progress', apiCourse?.id],
    queryFn: () => courseService.getCourseMyProgress(apiCourse!.id),
    enabled: Boolean(apiCourse?.id) && isAuthenticated && !usingPreview,
  });

  const progressMap = new Map(
    (lessonProgressList ?? []).map((p) => [p.lessonId, p]),
  );

  const allLessons = course?.modules.flatMap((m) => m.lessons) ?? [];
  const previewLessonsCount = allLessons.filter((l) => l.isPreviewFree).length;
  const firstLesson = allLessons[0];
  const firstPreviewLesson = allLessons.find((l) => l.isPreviewFree);
  const nextIncompleteLesson = allLessons.find(
    (l) => !progressMap.get(l.id)?.isCompleted,
  );
  const resumeLesson = nextIncompleteLesson ?? firstLesson;

  const fallbackPreviewCourse =
    (slug && MOCK_COURSE_DETAILS[slug]) ||
    Object.values(MOCK_COURSE_DETAILS)[0];

  const isNotFoundError =
    axios.isAxiosError(error) && error.response?.status === 404;

  const loginRedirectUrl = `/login?redirect=${encodeURIComponent(location.pathname)}`;

  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round(progress?.percentage ?? 0)),
  );

  return (
    <AppShell title={course?.title ?? 'Detail Kursus'}>
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-6 space-y-6">
        <Link
          to="/learn?tab=courses"
          className="inline-flex items-center gap-1.5 rounded-lg px-1 py-0.5 text-[12px] font-medium text-muted-foreground hover:text-foreground transition-colors duration-150 ease-[var(--ease-ui)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
          Kembali ke Daftar Kursus
        </Link>

        {isLoading && !course ? (
          <CourseDetailSkeleton />
        ) : isError && !isNotFoundError && !course ? (
          <QueryErrorState
            title="Gagal memuat data"
            onRetry={() => void refetch()}
            onLoadPreview={
              fallbackPreviewCourse
                ? () => setPreviewCourse(fallbackPreviewCourse)
                : undefined
            }
            isRetrying={isFetching}
          />
        ) : !course ? (
          <EmptyState
            icon={<BookOpen className="w-5 h-5" strokeWidth={1.5} />}
            title="Kursus tidak ditemukan"
            description="Kursus yang Anda cari tidak tersedia atau telah dihapus."
            action={
              <Link
                to="/learn?tab=courses"
                className={cn(
                  buttonVariants({ variant: 'default', size: 'sm' }),
                  'rounded-xl',
                )}
              >
                Kembali ke Daftar Kursus
              </Link>
            }
          />
        ) : (
          <>
            {/* Course Hero Card (Student Notebook Header) */}
            <div className="animate-fade-up overflow-hidden rounded-[26px] bg-[#A0FF83] p-6 text-[#000000] sm:p-8">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
                <div className="md:col-span-8 flex flex-col justify-between gap-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex rounded-full bg-[#8044FF] px-3.5 py-1 text-xs font-bold text-white">
                        {course.category}
                      </span>
                      <span className="inline-flex rounded-full bg-[#000000] px-3 py-1 text-xs font-bold text-white">
                        {course.isFree ? 'Gratis' : 'Pro'}
                      </span>
                      <span className="inline-flex rounded-full bg-[#000000]/10 px-3 py-1 text-xs font-bold text-[#000000]">
                        {course.level}
                      </span>
                    </div>
                    <h1 className="mt-4 font-display text-2xl font-extrabold leading-tight tracking-tight text-[#000000] sm:text-3xl">
                      {course.title}
                    </h1>
                    <p className="mt-2.5 text-[14px] leading-relaxed text-[#000000]/85">
                      {course.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#000000]/15 pt-4">
                    {isAuthenticated && !usingPreview ? (
                      <div className="flex items-center gap-4">
                        <ProgressRing
                          label="Progres Kursus"
                          value={progress?.percentage ?? 0}
                          size={38}
                        />
                        <div className="space-y-1 text-xs">
                          <div className="flex items-center justify-between gap-3">
                            <span className="font-semibold text-[#000000]/80">
                              Bab Selesai
                            </span>
                            <span className="font-extrabold text-[#000000] tabular-nums">
                              {progress?.completedLessons ?? 0} /{' '}
                              {progress?.totalLessons ?? allLessons.length}
                            </span>
                          </div>
                          <div className="h-2 w-36 overflow-hidden rounded-full bg-[#000000]/15">
                            <div
                              className="h-full rounded-full bg-[#000000]"
                              style={{ width: `${progressPercent}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-0.5 text-xs">
                        <div className="font-bold text-[#000000] tabular-nums">
                          {allLessons.length} bab materi • {previewLessonsCount}{' '}
                          pratinjau gratis
                        </div>
                        <div className="text-[#000000]/75">
                          Masuk akun untuk menyimpan progres bab yang dipelajari
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                      {isAuthenticated ? (
                        resumeLesson && (
                          <Link
                            to={`/courses/${course.slug}/lessons/${resumeLesson.id}`}
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#000000] px-5 text-xs font-extrabold text-white transition-colors duration-150 hover:bg-[#222430] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#000000]"
                          >
                            <PlayCircle className="h-4 w-4" aria-hidden="true" />
                            {progress && progress.completedLessons > 0
                              ? 'Lanjutkan Belajar'
                              : 'Mulai Bab 1'}
                          </Link>
                        )
                      ) : (
                        <>
                          {firstPreviewLesson && (
                            <Link
                              to={`/courses/${course.slug}/lessons/${firstPreviewLesson.id}`}
                              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#000000] px-5 text-xs font-extrabold text-white transition-colors duration-150 hover:bg-[#222430] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#000000]"
                            >
                              <PlayCircle className="h-4 w-4" aria-hidden="true" />
                              Baca Pratinjau Gratis
                            </Link>
                          )}
                          <Link
                            to={loginRedirectUrl}
                            className="inline-flex min-h-[44px] items-center rounded-xl bg-white px-4 text-xs font-extrabold text-[#000000] transition-colors duration-150 hover:bg-[#F4F5FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#000000]"
                          >
                            Masuk
                          </Link>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="md:col-span-4 overflow-hidden rounded-2xl border-2 border-[#000000]/15 bg-white">
                  {course.thumbnailUrl ? (
                    <img
                      src={course.thumbnailUrl}
                      alt={course.title}
                      width={480}
                      height={270}
                      className="h-44 w-full object-cover md:h-48"
                    />
                  ) : (
                    <div className="h-44 md:h-48">
                      <TrenningIllustration seed={course.id} />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Modules & Lessons Syllabus List */}
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <h2 className="font-display text-xl font-extrabold text-foreground">
                    Daftar Bab &amp; Materi
                  </h2>
                  <HighlighterScribble className="w-24" />
                </div>
                <span className="rounded-full bg-[#F4F5FA] px-3 py-1 text-xs font-bold text-foreground tabular-nums dark:bg-muted">
                  {course.modules.length} modul • {allLessons.length} bab
                </span>
              </div>

              {course.modules.length === 0 ? (
                <EmptyState
                  title="Belum ada modul pada kursus ini"
                  description="Kurator materi belum menambahkan daftar bab pembelajaran."
                />
              ) : (
                course.modules.map((mod, mIdx) => {
                  const staggerClass =
                    mIdx < 6 ? `stagger-${mIdx + 1}` : undefined;
                  return (
                    <section
                      key={mod.id}
                      className={cn('animate-fade-up space-y-2.5', staggerClass)}
                    >
                      <div className="flex items-center justify-between px-1">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#000000] text-xs font-extrabold text-white tabular-nums dark:bg-[#A0FF83] dark:text-[#000000]">
                            {mIdx + 1}
                          </span>
                          <h3 className="truncate font-display text-[15px] font-extrabold text-foreground">
                            {mod.title}
                          </h3>
                        </div>
                        <span className="shrink-0 text-xs font-medium text-muted-foreground tabular-nums">
                          {mod.lessons.length} bab
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        {mod.lessons.length === 0 ? (
                          <div className="rounded-2xl bg-[#F4F5FA] px-4 py-3 text-xs text-muted-foreground dark:bg-muted">
                            Belum ada bab di modul ini.
                          </div>
                        ) : (
                          mod.lessons.map((lesson, lIdx) => {
                            const lp = isAuthenticated
                              ? progressMap.get(lesson.id)
                              : undefined;
                            const isUnlocked =
                              lesson.isPreviewFree || isAuthenticated;
                            const lessonHref = isUnlocked
                              ? `/courses/${course.slug}/lessons/${lesson.id}`
                              : `/login?redirect=${encodeURIComponent(`/courses/${course.slug}/lessons/${lesson.id}`)}`;

                            return (
                              <Link
                                key={lesson.id}
                                to={lessonHref}
                                className="flex w-full items-center justify-between gap-3.5 rounded-[20px] bg-[#F4F5FA] p-4 text-left transition-colors duration-150 ease-[var(--ease-ui)] hover:bg-border/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-[#171922] dark:hover:bg-[#222533]"
                              >
                                <div className="flex min-w-0 items-center gap-3.5">
                                  <SubjectScribbleBadge
                                    category={course.category}
                                    seed={mIdx * 10 + lIdx}
                                  />
                                  <div className="min-w-0">
                                    <div className="line-clamp-2 font-display text-[14.5px] font-bold leading-snug text-foreground">
                                      {lesson.title}
                                    </div>
                                    <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                                      <span className="inline-flex items-center gap-1 tabular-nums">
                                        <Clock
                                          className="h-3.5 w-3.5"
                                          aria-hidden="true"
                                        />
                                        {lesson.estimatedReadMinutes} menit baca
                                      </span>
                                      {lp &&
                                        lp.lastWatchedSecond > 0 &&
                                        !lp.isCompleted && (
                                          <span className="tabular-nums">
                                            • Video {lp.lastWatchedSecond} dtk
                                          </span>
                                        )}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex shrink-0 items-center gap-2">
                                  {lp?.isCompleted ? (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-[#A0FF83] px-3 py-1 text-xs font-extrabold text-[#000000]">
                                      <CheckCircle2
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                      />
                                      Selesai
                                    </span>
                                  ) : lesson.isPreviewFree ? (
                                    <Badge variant="success">Gratis</Badge>
                                  ) : !isAuthenticated ? (
                                    <Badge variant="neutral">
                                      <Lock
                                        className="h-3 w-3"
                                        aria-hidden="true"
                                      />
                                      Masuk
                                    </Badge>
                                  ) : (
                                    <Badge variant="neutral">Buka Bab</Badge>
                                  )}
                                </div>
                              </Link>
                            );
                          })
                        )}
                      </div>
                    </section>
                  );
                })
              )}
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
