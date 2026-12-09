import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  BookOpen,
  Layers,
  FileText,
  Edit3,
} from 'lucide-react';
import { courseService } from '@/services/course.service';
import { useToast } from '@/contexts/ToastContext';
import { getErrorMessage } from '@/lib/api';
import { slugify } from '@/lib/format';
import type {
  Course,
  CourseModule,
  LessonBlockType,
  LessonContentBlock,
  LessonMaterial,
  UpdateBlockDto,
} from '@/types/api';
import {
  Badge,
  Button,
  EmptyState,
  Input,
  Modal,
  QueryErrorState,
  Select,
  Switch,
  Textarea,
} from '@/components/ui/Primitives';
import { cn } from '@/lib/cn';

const ICON_BTN_CLS =
  'inline-flex items-center justify-center rounded-lg p-1.5 text-[var(--text-muted)] transition-[color,background-color] duration-150 ease-[var(--ease-ui)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer disabled:opacity-40 disabled:pointer-events-none';

const DANGER_ICON_BTN_CLS =
  'inline-flex items-center justify-center rounded-lg p-1.5 text-[var(--text-muted)] transition-[color,background-color] duration-150 ease-[var(--ease-ui)] hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer disabled:opacity-40 disabled:pointer-events-none';

export function AdminCoursesPanel() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const [selectedModuleId, setSelectedModuleId] = useState<number | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<number | null>(null);

  // Course modal
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [cTitle, setCTitle] = useState('');
  const [cSlug, setCSlug] = useState('');
  const [cDesc, setCDesc] = useState('');
  const [cCat, setCCat] = useState('UTBK');
  const [cLevel, setCLevel] = useState('Beginner');
  const [cThumb, setCThumb] = useState('');
  const [cFree, setCFree] = useState(true);

  // Module quick form & edit modal
  const [modTitle, setModTitle] = useState('');
  const [moduleModalOpen, setModuleModalOpen] = useState(false);
  const [editingModule, setEditingModule] = useState<CourseModule | null>(null);
  const [editModTitle, setEditModTitle] = useState('');
  const [editModOrder, setEditModOrder] = useState('0');

  // Lesson quick form & edit modal
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonMinutes, setLessonMinutes] = useState('10');
  const [lessonPreviewFree, setLessonPreviewFree] = useState(true);
  const [lessonModalOpen, setLessonModalOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<LessonMaterial | null>(null);
  const [editLessonTitle, setEditLessonTitle] = useState('');
  const [editLessonSlug, setEditLessonSlug] = useState('');
  const [editLessonMinutes, setEditLessonMinutes] = useState('10');
  const [editLessonOrder, setEditLessonOrder] = useState('0');
  const [editLessonPreviewFree, setEditLessonPreviewFree] = useState(true);

  // Block composer & edit modal
  const [blockType, setBlockType] = useState<LessonBlockType>('TEXT');
  const [blockText, setBlockText] = useState('');
  const [blockMedia, setBlockMedia] = useState('');
  const [blockCaption, setBlockCaption] = useState('');
  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState<LessonContentBlock | null>(
    null,
  );
  const [editBlockText, setEditBlockText] = useState('');
  const [editBlockMedia, setEditBlockMedia] = useState('');
  const [editBlockCaption, setEditBlockCaption] = useState('');
  const [editBlockOrder, setEditBlockOrder] = useState('0');

  const {
    data: coursesRes,
    isLoading: coursesLoading,
    isError: coursesError,
    refetch: refetchCourses,
    isFetching: coursesFetching,
  } = useQuery({
    queryKey: ['admin', 'courses'],
    queryFn: () => courseService.list({ limit: 100 }),
  });

  const courses = coursesRes?.data ?? [];

  const {
    data: courseDetail,
    isLoading: courseDetailLoading,
    isError: courseDetailError,
    refetch: refetchCourseDetail,
    isFetching: courseDetailFetching,
  } = useQuery({
    queryKey: ['admin', 'course-detail', selectedCourseId],
    queryFn: () => courseService.getById(selectedCourseId!),
    enabled: Boolean(selectedCourseId),
  });

  const {
    data: lessonDetail,
    isLoading: lessonDetailLoading,
    isError: lessonDetailError,
    refetch: refetchLessonDetail,
    isFetching: lessonDetailFetching,
  } = useQuery({
    queryKey: ['admin', 'lesson-detail', selectedLessonId],
    queryFn: () => courseService.getLesson(selectedLessonId!),
    enabled: Boolean(selectedLessonId),
  });

  const openCourseModal = (course?: Course) => {
    if (course) {
      setEditingCourse(course);
      setCTitle(course.title);
      setCSlug(course.slug);
      setCDesc(course.description);
      setCCat(course.category);
      setCLevel(course.level);
      setCThumb(course.thumbnailUrl ?? '');
      setCFree(course.isFree);
    } else {
      setEditingCourse(null);
      setCTitle('');
      setCSlug('');
      setCDesc('');
      setCCat('UTBK');
      setCLevel('Beginner');
      setCThumb('');
      setCFree(true);
    }
    setCourseModalOpen(true);
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: cTitle.trim(),
      ...(cSlug.trim() ? { slug: cSlug.trim() } : { slug: slugify(cTitle) }),
      description: cDesc.trim(),
      category: cCat.trim(),
      level: cLevel.trim(),
      isFree: cFree,
      ...(cThumb.trim() ? { thumbnailUrl: cThumb.trim() } : {}),
    };

    try {
      if (editingCourse) {
        await courseService.update(editingCourse.id, payload);
        toast.success('Kursus diperbarui');
      } else {
        const created = await courseService.create(payload);
        setSelectedCourseId(created.id);
        toast.success('Kursus baru dibuat');
      }
      setCourseModalOpen(false);
      await queryClient.invalidateQueries({ queryKey: ['admin'] });
      await queryClient.invalidateQueries({ queryKey: ['courses'] });
    } catch (err) {
      toast.error('Gagal menyimpan kursus', getErrorMessage(err));
    }
  };

  const handleDeleteCourse = async (id: number) => {
    try {
      await courseService.remove(id);
      if (selectedCourseId === id) {
        setSelectedCourseId(null);
        setSelectedModuleId(null);
        setSelectedLessonId(null);
      }
      toast.success('Kursus dihapus');
      await queryClient.invalidateQueries({ queryKey: ['admin'] });
    } catch (err) {
      toast.error('Gagal menghapus kursus', getErrorMessage(err));
    }
  };

  const handleAddModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId || !modTitle.trim()) return;
    try {
      const mod = await courseService.createModule(selectedCourseId, {
        title: modTitle.trim(),
      });
      setModTitle('');
      setSelectedModuleId(mod.id);
      toast.success('Modul ditambahkan');
      await queryClient.invalidateQueries({
        queryKey: ['admin', 'course-detail', selectedCourseId],
      });
    } catch (err) {
      toast.error('Gagal menambah modul', getErrorMessage(err));
    }
  };

  const openModuleModal = (mod: CourseModule) => {
    setEditingModule(mod);
    setEditModTitle(mod.title);
    setEditModOrder(String(mod.orderIndex));
    setModuleModalOpen(true);
  };

  const handleSaveModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId || !editingModule || !editModTitle.trim()) return;
    try {
      await courseService.updateModule(selectedCourseId, editingModule.id, {
        title: editModTitle.trim(),
        orderIndex: Math.max(0, Math.trunc(Number(editModOrder) || 0)),
      });
      setModuleModalOpen(false);
      toast.success('Modul diperbarui');
      await queryClient.invalidateQueries({
        queryKey: ['admin', 'course-detail', selectedCourseId],
      });
      await queryClient.invalidateQueries({ queryKey: ['courses'] });
    } catch (err) {
      toast.error('Gagal memperbarui modul', getErrorMessage(err));
    }
  };

  const handleReorderModule = async (idx: number, dir: -1 | 1) => {
    if (!courseDetail) return;
    const list = [...courseDetail.modules];
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    [list[idx], list[targetIdx]] = [list[targetIdx], list[idx]];
    try {
      await courseService.reorderModules(courseDetail.id, {
        orderedIds: list.map((m) => m.id),
      });
      await queryClient.invalidateQueries({
        queryKey: ['admin', 'course-detail', courseDetail.id],
      });
    } catch (err) {
      toast.error('Gagal mengurutkan modul', getErrorMessage(err));
    }
  };

  const handleDeleteModule = async (moduleId: number) => {
    if (!selectedCourseId) return;
    try {
      await courseService.removeModule(selectedCourseId, moduleId);
      if (selectedModuleId === moduleId) {
        setSelectedModuleId(null);
        setSelectedLessonId(null);
      }
      toast.success('Modul dihapus');
      await queryClient.invalidateQueries({
        queryKey: ['admin', 'course-detail', selectedCourseId],
      });
    } catch (err) {
      toast.error('Gagal menghapus modul', getErrorMessage(err));
    }
  };

  const handleAddLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedModuleId || !lessonTitle.trim()) return;
    try {
      const created = await courseService.createLesson(selectedModuleId, {
        title: lessonTitle.trim(),
        estimatedReadMinutes: Math.max(0, Math.trunc(Number(lessonMinutes) || 0)),
        isPreviewFree: lessonPreviewFree,
      });
      setLessonTitle('');
      setSelectedLessonId(created.id);
      toast.success('Lesson ditambahkan');
      await queryClient.invalidateQueries({
        queryKey: ['admin', 'course-detail', selectedCourseId],
      });
    } catch (err) {
      toast.error('Gagal menambah lesson', getErrorMessage(err));
    }
  };

  const openLessonModal = (lesson: LessonMaterial) => {
    setEditingLesson(lesson);
    setEditLessonTitle(lesson.title);
    setEditLessonSlug(lesson.slug);
    setEditLessonMinutes(String(lesson.estimatedReadMinutes));
    setEditLessonOrder(String(lesson.orderIndex));
    setEditLessonPreviewFree(lesson.isPreviewFree);
    setLessonModalOpen(true);
  };

  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLesson || !editLessonTitle.trim()) return;
    try {
      await courseService.updateLesson(editingLesson.id, {
        title: editLessonTitle.trim(),
        ...(editLessonSlug.trim() ? { slug: editLessonSlug.trim() } : {}),
        estimatedReadMinutes: Math.max(
          0,
          Math.trunc(Number(editLessonMinutes) || 0),
        ),
        orderIndex: Math.max(0, Math.trunc(Number(editLessonOrder) || 0)),
        isPreviewFree: editLessonPreviewFree,
      });
      setLessonModalOpen(false);
      toast.success('Lesson diperbarui');
      await queryClient.invalidateQueries({
        queryKey: ['admin', 'course-detail', selectedCourseId],
      });
      await queryClient.invalidateQueries({
        queryKey: ['admin', 'lesson-detail', editingLesson.id],
      });
      await queryClient.invalidateQueries({ queryKey: ['courses'] });
    } catch (err) {
      toast.error('Gagal memperbarui lesson', getErrorMessage(err));
    }
  };

  const handleDeleteLesson = async (lessonId: number) => {
    try {
      await courseService.removeLesson(lessonId);
      if (selectedLessonId === lessonId) setSelectedLessonId(null);
      toast.success('Lesson dihapus');
      await queryClient.invalidateQueries({
        queryKey: ['admin', 'course-detail', selectedCourseId],
      });
    } catch (err) {
      toast.error('Gagal menghapus lesson', getErrorMessage(err));
    }
  };

  const handleAddBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLessonId) return;
    const isMedia = blockType === 'IMAGE' || blockType === 'VIDEO';
    if (isMedia && !blockMedia.trim()) {
      toast.error('URL media wajib diisi untuk blok IMAGE/VIDEO');
      return;
    }
    if (!isMedia && !blockText.trim()) {
      toast.error('Isi teks wajib diisi untuk blok ini');
      return;
    }
    try {
      await courseService.createBlock(selectedLessonId, {
        blockType,
        ...(isMedia
          ? {
              mediaUrl: blockMedia.trim(),
              textContent: blockText.trim() || undefined,
            }
          : { textContent: blockText.trim() }),
        ...(blockCaption.trim() ? { caption: blockCaption.trim() } : {}),
      });
      setBlockText('');
      setBlockMedia('');
      setBlockCaption('');
      toast.success(`Blok ${blockType} ditambahkan`);
      await queryClient.invalidateQueries({
        queryKey: ['admin', 'lesson-detail', selectedLessonId],
      });
    } catch (err) {
      toast.error('Gagal menambah blok konten', getErrorMessage(err));
    }
  };

  const openBlockModal = (block: LessonContentBlock) => {
    setEditingBlock(block);
    setEditBlockText(block.textContent ?? '');
    setEditBlockMedia(block.mediaUrl ?? '');
    setEditBlockCaption(block.caption ?? '');
    setEditBlockOrder(String(block.orderIndex));
    setBlockModalOpen(true);
  };

  const handleSaveBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lessonDetail || !editingBlock) return;
    const isMedia =
      editingBlock.blockType === 'IMAGE' || editingBlock.blockType === 'VIDEO';
    if (isMedia && !editBlockMedia.trim()) {
      toast.error('URL media wajib diisi untuk blok IMAGE/VIDEO');
      return;
    }
    if (!isMedia && !editBlockText.trim()) {
      toast.error('Isi teks wajib diisi untuk blok ini');
      return;
    }

    const payload: UpdateBlockDto = {
      orderIndex: Math.max(0, Math.trunc(Number(editBlockOrder) || 0)),
      caption: editBlockCaption.trim(),
      ...(isMedia
        ? {
            mediaUrl: editBlockMedia.trim(),
            ...(editBlockText.trim() ? { textContent: editBlockText.trim() } : {}),
          }
        : { textContent: editBlockText.trim() }),
    };

    try {
      await courseService.updateBlock(lessonDetail.id, editingBlock.id, payload);
      setBlockModalOpen(false);
      toast.success('Blok konten diperbarui');
      await queryClient.invalidateQueries({
        queryKey: ['admin', 'lesson-detail', lessonDetail.id],
      });
    } catch (err) {
      toast.error('Gagal memperbarui blok konten', getErrorMessage(err));
    }
  };

  const handleReorderBlock = async (idx: number, dir: -1 | 1) => {
    if (!lessonDetail) return;
    const list = [...lessonDetail.blocks];
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    [list[idx], list[targetIdx]] = [list[targetIdx], list[idx]];
    try {
      await courseService.reorderBlocks(lessonDetail.id, {
        orderedIds: list.map((b) => b.id),
      });
      await queryClient.invalidateQueries({
        queryKey: ['admin', 'lesson-detail', lessonDetail.id],
      });
    } catch (err) {
      toast.error('Gagal mengurutkan blok', getErrorMessage(err));
    }
  };

  const handleDeleteBlock = async (blockId: number) => {
    if (!lessonDetail) return;
    try {
      await courseService.removeBlock(lessonDetail.id, blockId);
      toast.success('Blok konten dihapus');
      await queryClient.invalidateQueries({
        queryKey: ['admin', 'lesson-detail', lessonDetail.id],
      });
    } catch (err) {
      toast.error('Gagal menghapus blok konten', getErrorMessage(err));
    }
  };

  const activeModule = courseDetail?.modules.find(
    (m) => m.id === selectedModuleId,
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold">
            Manajemen Kursus, Modul &amp; 5-Blok Lesson
          </h2>
          <p className="text-[12px] text-[var(--text-muted)]">
            Pilih kursus untuk menyusun modul, lesson, serta blok TEXT, IMAGE, VIDEO, CODE, dan CALLOUT.
          </p>
        </div>
        <Button size="sm" onClick={() => openCourseModal()}>
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          Kursus Baru
        </Button>
      </div>

      {/* 3-Column Builder Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Column 1: Courses */}
        <div className="lg:col-span-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="flex items-center gap-2 text-[12px] font-medium text-[var(--text-muted)]">
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              Daftar kursus (<span className="tabular-nums">{courses.length}</span>)
            </span>
          </div>

          {coursesLoading ? (
            <div className="space-y-2" aria-busy="true" aria-label="Memuat daftar kursus">
              <div className="h-14 rounded-lg bg-muted" />
              <div className="h-14 rounded-lg bg-muted" />
              <div className="h-14 rounded-lg bg-muted" />
            </div>
          ) : coursesError ? (
            <QueryErrorState
              title="Gagal memuat daftar kursus"
              onRetry={() => void refetchCourses()}
              isRetrying={coursesFetching}
              className="py-8"
            />
          ) : courses.length === 0 ? (
            <EmptyState
              icon={<BookOpen className="w-4 h-4" />}
              title="Belum ada kursus"
              actionLabel="Kursus Baru"
              onAction={() => openCourseModal()}
              className="py-8"
            />
          ) : (
            <div className="space-y-1.5 max-h-[460px] overflow-y-auto overscroll-contain">
              {courses.map((c) => {
                const isSelected = selectedCourseId === c.id;
                return (
                  <div
                    key={c.id}
                    className={cn(
                      'flex items-start justify-between gap-2 rounded-lg border p-2 transition-[color,background-color,border-color] duration-150 ease-[var(--ease-ui)]',
                      isSelected
                        ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)]/50'
                        : 'border-[var(--border-subtle)] hover:bg-[var(--bg-sidebar)]',
                    )}
                  >
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        setSelectedCourseId(c.id);
                        setSelectedModuleId(null);
                        setSelectedLessonId(null);
                      }}
                      className="flex-1 min-w-0 rounded-md px-1 py-0.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <div className="text-[13px] font-semibold truncate text-[var(--text-primary)]">
                        {c.title}
                      </div>
                      <div className="mt-1 flex items-center gap-1.5">
                        <Badge variant={c.isFree ? 'success' : 'primary'}>
                          {c.isFree ? 'Gratis' : 'Premium'}
                        </Badge>
                        <span className="text-[11px] text-[var(--text-muted)]">
                          {c.category}
                        </span>
                      </div>
                    </button>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        aria-label={`Edit kursus ${c.title}`}
                        onClick={() => openCourseModal(c)}
                        className={ICON_BTN_CLS}
                      >
                        <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Hapus kursus ${c.title}`}
                        onClick={() => void handleDeleteCourse(c.id)}
                        className={DANGER_ICON_BTN_CLS}
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Column 2: Modules & Lessons */}
        <div className="lg:col-span-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-4">
          {!selectedCourseId ? (
            <EmptyState
              icon={<Layers className="w-4 h-4" />}
              title="Pilih kursus di sebelah kiri"
            />
          ) : courseDetailLoading ? (
            <div className="space-y-2" aria-busy="true" aria-label="Memuat detail kursus">
              <div className="h-8 rounded-lg bg-muted" />
              <div className="h-12 rounded-lg bg-muted" />
              <div className="h-12 rounded-lg bg-muted" />
            </div>
          ) : courseDetailError || !courseDetail ? (
            <QueryErrorState
              title="Gagal memuat modul kursus"
              onRetry={() => void refetchCourseDetail()}
              isRetrying={courseDetailFetching}
              className="py-8"
            />
          ) : (
            <>
              <div className="space-y-2">
                <div className="text-[12px] font-medium text-[var(--text-muted)]">
                  Modul (<span className="tabular-nums">{courseDetail.modules.length}</span>)
                </div>
                <form onSubmit={handleAddModule} className="flex gap-1.5">
                  <label htmlFor="new-module-title" className="sr-only">
                    Judul modul baru
                  </label>
                  <Input
                    id="new-module-title"
                    name="moduleTitle"
                    value={modTitle}
                    onChange={(e) => setModTitle(e.target.value)}
                    placeholder="Judul modul baru…"
                    className="h-8 text-[12px]"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    aria-label="Tambah modul baru"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  </Button>
                </form>

                {courseDetail.modules.length === 0 ? (
                  <EmptyState
                    title="Belum ada modul"
                    description="Tambahkan modul pertama di atas."
                    className="py-6"
                  />
                ) : (
                  <div className="space-y-1.5 max-h-48 overflow-y-auto overscroll-contain">
                    {courseDetail.modules.map((mod, idx) => {
                      const isSelected = selectedModuleId === mod.id;
                      return (
                        <div
                          key={mod.id}
                          className={cn(
                            'flex items-center justify-between gap-1.5 rounded-lg border px-2 py-1.5 text-[12px] transition-[color,background-color,border-color] duration-150 ease-[var(--ease-ui)]',
                            isSelected
                              ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)]/50 font-semibold'
                              : 'border-[var(--border-subtle)] hover:bg-[var(--bg-sidebar)]',
                          )}
                        >
                          <button
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => {
                              setSelectedModuleId(mod.id);
                              setSelectedLessonId(null);
                            }}
                            className="flex-1 min-w-0 rounded-md px-1 py-0.5 text-left truncate cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {mod.title}
                          </button>
                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              aria-label={`Edit modul ${mod.title}`}
                              onClick={() => openModuleModal(mod)}
                              className={ICON_BTN_CLS}
                            >
                              <Edit3 className="w-3 h-3" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Geser modul ${mod.title} ke atas`}
                              disabled={idx === 0}
                              onClick={() => void handleReorderModule(idx, -1)}
                              className={ICON_BTN_CLS}
                            >
                              <ArrowUp className="w-3 h-3" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Geser modul ${mod.title} ke bawah`}
                              disabled={idx === courseDetail.modules.length - 1}
                              onClick={() => void handleReorderModule(idx, 1)}
                              className={ICON_BTN_CLS}
                            >
                              <ArrowDown className="w-3 h-3" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Hapus modul ${mod.title}`}
                              onClick={() => void handleDeleteModule(mod.id)}
                              className={DANGER_ICON_BTN_CLS}
                            >
                              <Trash2 className="w-3 h-3" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {activeModule && (
                <div className="space-y-2 pt-3 border-t border-[var(--border-subtle)]">
                  <div className="text-[12px] font-medium text-[var(--text-muted)]">
                    Lesson pada {activeModule.title}
                  </div>
                  <form onSubmit={handleAddLesson} className="space-y-2">
                    <div>
                      <label htmlFor="new-lesson-title" className="sr-only">
                        Judul lesson baru
                      </label>
                      <Input
                        id="new-lesson-title"
                        name="lessonTitle"
                        value={lessonTitle}
                        onChange={(e) => setLessonTitle(e.target.value)}
                        placeholder="Judul lesson baru…"
                        className="h-8 text-[12px]"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <label htmlFor="new-lesson-minutes" className="sr-only">
                        Estimasi durasi menit
                      </label>
                      <Input
                        id="new-lesson-minutes"
                        name="estimatedReadMinutes"
                        type="number"
                        min={0}
                        value={lessonMinutes}
                        onChange={(e) => setLessonMinutes(e.target.value)}
                        className="h-8 w-20 text-[12px] tabular-nums"
                        title="Estimasi menit"
                      />
                      <label
                        htmlFor="new-lesson-preview-free"
                        className="flex items-center gap-1.5 text-[11px] flex-1 cursor-pointer"
                      >
                        <Switch
                          id="new-lesson-preview-free"
                          checked={lessonPreviewFree}
                          onCheckedChange={setLessonPreviewFree}
                        />
                        Preview Gratis
                      </label>
                      <Button type="submit" size="sm">
                        Tambah
                      </Button>
                    </div>
                  </form>

                  {activeModule.lessons.length === 0 ? (
                    <EmptyState
                      title="Belum ada lesson"
                      description="Tambahkan lesson baru di atas."
                      className="py-5"
                    />
                  ) : (
                    <div className="space-y-1 max-h-44 overflow-y-auto overscroll-contain">
                      {activeModule.lessons.map((l) => {
                        const isSelected = selectedLessonId === l.id;
                        return (
                          <div
                            key={l.id}
                            className={cn(
                              'flex items-center justify-between gap-1.5 rounded-lg border px-2 py-1.5 text-[12px] transition-[color,background-color,border-color] duration-150 ease-[var(--ease-ui)]',
                              isSelected
                                ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)]/50 font-semibold'
                                : 'border-[var(--border-subtle)] hover:bg-[var(--bg-sidebar)]',
                            )}
                          >
                            <button
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => setSelectedLessonId(l.id)}
                              className="flex-1 min-w-0 rounded-md px-1 py-0.5 text-left truncate cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              {l.title}
                            </button>
                            <div className="flex items-center gap-0.5 shrink-0">
                              <button
                                type="button"
                                aria-label={`Edit lesson ${l.title}`}
                                onClick={() => openLessonModal(l)}
                                className={ICON_BTN_CLS}
                              >
                                <Edit3 className="w-3 h-3" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Hapus lesson ${l.title}`}
                                onClick={() => void handleDeleteLesson(l.id)}
                                className={DANGER_ICON_BTN_CLS}
                              >
                                <Trash2 className="w-3 h-3" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Column 3: 5-Block Content Editor */}
        <div className="lg:col-span-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-4">
          {!selectedLessonId ? (
            <EmptyState
              icon={<FileText className="w-4 h-4" />}
              title="Pilih lesson untuk edit 5 tipe blok konten"
            />
          ) : lessonDetailLoading ? (
            <div className="space-y-2" aria-busy="true" aria-label="Memuat blok konten">
              <div className="h-8 rounded-lg bg-muted" />
              <div className="h-24 rounded-lg bg-muted" />
              <div className="h-12 rounded-lg bg-muted" />
            </div>
          ) : lessonDetailError || !lessonDetail ? (
            <QueryErrorState
              title="Gagal memuat blok konten lesson"
              onRetry={() => void refetchLessonDetail()}
              isRetrying={lessonDetailFetching}
              className="py-8"
            />
          ) : (
            <>
              <div>
                <h3 className="text-[13px] font-semibold">
                  Blok Konten: {lessonDetail.title}
                </h3>
                <p className="text-[11px] text-[var(--text-muted)] tabular-nums">
                  {lessonDetail.blocks.length} blok tersimpan
                </p>
              </div>

              <form
                onSubmit={handleAddBlock}
                className="space-y-2.5 rounded-lg border border-[var(--color-primary)]/40 bg-[var(--bg-sidebar)] p-3"
              >
                <div>
                  <label htmlFor="new-block-type" className="block text-[11px] font-medium mb-1">
                    Tipe Blok
                  </label>
                  <Select
                    id="new-block-type"
                    name="blockType"
                    value={blockType}
                    onChange={(e) => setBlockType(e.target.value as LessonBlockType)}
                    className="w-full h-8 text-[12px]"
                  >
                    <option value="TEXT">TEXT (Paragraf / Penjelasan)</option>
                    <option value="IMAGE">IMAGE (URL Gambar)</option>
                    <option value="VIDEO">VIDEO (URL MP4 / Video)</option>
                    <option value="CODE">CODE (Blok Kode)</option>
                    <option value="CALLOUT">CALLOUT (INFO / TIP / WARNING)</option>
                  </Select>
                </div>

                <div>
                  <label htmlFor="new-block-caption" className="block text-[11px] font-medium mb-1">
                    Caption / Bahasa / Variant
                  </label>
                  <Input
                    id="new-block-caption"
                    name="caption"
                    value={blockCaption}
                    onChange={(e) => setBlockCaption(e.target.value)}
                    placeholder="Caption / Bahasa kode / Variant CALLOUT…"
                    className="h-8 text-[12px]"
                  />
                </div>

                {(blockType === 'IMAGE' || blockType === 'VIDEO') && (
                  <div>
                    <label htmlFor="new-block-media" className="block text-[11px] font-medium mb-1">
                      URL Media
                    </label>
                    <Input
                      id="new-block-media"
                      name="mediaUrl"
                      spellCheck={false}
                      value={blockMedia}
                      onChange={(e) => setBlockMedia(e.target.value)}
                      placeholder="https://… (mediaUrl wajib)"
                      className="h-8 text-[12px]"
                      required
                    />
                  </div>
                )}

                {(blockType === 'TEXT' ||
                  blockType === 'CODE' ||
                  blockType === 'CALLOUT') && (
                  <div>
                    <label htmlFor="new-block-text" className="block text-[11px] font-medium mb-1">
                      Konten Teks
                    </label>
                    <Textarea
                      id="new-block-text"
                      name="textContent"
                      rows={3}
                      value={blockText}
                      onChange={(e) => setBlockText(e.target.value)}
                      placeholder="Isi textContent…"
                      className="text-[12px]"
                      required
                    />
                  </div>
                )}

                <Button type="submit" size="sm" className="w-full">
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  Tambah Blok {blockType}
                </Button>
              </form>

              {lessonDetail.blocks.length === 0 ? (
                <EmptyState
                  title="Belum ada blok konten"
                  description="Tambahkan blok pertama pada form di atas."
                  className="py-6"
                />
              ) : (
                <div className="space-y-1.5 max-h-60 overflow-y-auto overscroll-contain">
                  {lessonDetail.blocks.map((b, idx) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] px-2.5 py-2 text-[11px]"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] text-[var(--text-muted)] tabular-nums">
                            #{idx + 1}
                          </span>
                          <Badge variant="primary">{b.blockType}</Badge>
                        </div>
                        <div className="mt-1 truncate text-[var(--text-primary)]">
                          {b.textContent || b.mediaUrl || b.caption}
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          aria-label={`Edit blok ${idx + 1} (${b.blockType})`}
                          onClick={() => openBlockModal(b)}
                          className={ICON_BTN_CLS}
                        >
                          <Edit3 className="w-3 h-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Geser blok ${idx + 1} ke atas`}
                          disabled={idx === 0}
                          onClick={() => void handleReorderBlock(idx, -1)}
                          className={ICON_BTN_CLS}
                        >
                          <ArrowUp className="w-3 h-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Geser blok ${idx + 1} ke bawah`}
                          disabled={idx === lessonDetail.blocks.length - 1}
                          onClick={() => void handleReorderBlock(idx, 1)}
                          className={ICON_BTN_CLS}
                        >
                          <ArrowDown className="w-3 h-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Hapus blok ${idx + 1} (${b.blockType})`}
                          onClick={() => void handleDeleteBlock(b.id)}
                          className={DANGER_ICON_BTN_CLS}
                        >
                          <Trash2 className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Course Create/Edit Modal */}
      <Modal
        open={courseModalOpen}
        onClose={() => setCourseModalOpen(false)}
        title={editingCourse ? 'Edit Kursus' : 'Buat Kursus Baru'}
      >
        <form onSubmit={handleSaveCourse} className="space-y-3">
          <div>
            <label htmlFor="course-title" className="block text-[12px] font-medium mb-1">
              Judul
            </label>
            <Input
              id="course-title"
              name="title"
              value={cTitle}
              onChange={(e) => setCTitle(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="course-slug" className="block text-[12px] font-medium mb-1">
              Slug (kebab-case)
            </label>
            <Input
              id="course-slug"
              name="slug"
              spellCheck={false}
              value={cSlug}
              onChange={(e) => setCSlug(e.target.value)}
              placeholder={slugify(cTitle) || 'penalaran-umum-utbk'}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="course-category" className="block text-[12px] font-medium mb-1">
                Kategori
              </label>
              <Input
                id="course-category"
                name="category"
                value={cCat}
                onChange={(e) => setCCat(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="course-level" className="block text-[12px] font-medium mb-1">
                Level
              </label>
              <Input
                id="course-level"
                name="level"
                value={cLevel}
                onChange={(e) => setCLevel(e.target.value)}
                required
              />
            </div>
          </div>
          <div>
            <label htmlFor="course-thumbnail" className="block text-[12px] font-medium mb-1">
              URL Thumbnail (opsional)
            </label>
            <Input
              id="course-thumbnail"
              name="thumbnailUrl"
              spellCheck={false}
              value={cThumb}
              onChange={(e) => setCThumb(e.target.value)}
              placeholder="Kosongkan untuk pakai ilustrasi vektor Trenning"
            />
          </div>
          <div>
            <label htmlFor="course-description" className="block text-[12px] font-medium mb-1">
              Deskripsi
            </label>
            <Textarea
              id="course-description"
              name="description"
              rows={3}
              value={cDesc}
              onChange={(e) => setCDesc(e.target.value)}
              required
            />
          </div>
          <label
            htmlFor="course-is-free"
            className="flex items-center gap-2 text-[12px] font-medium cursor-pointer"
          >
            <Switch
              id="course-is-free"
              checked={cFree}
              onCheckedChange={setCFree}
            />
            Akses Kursus Gratis
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCourseModalOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit">Simpan Kursus</Button>
          </div>
        </form>
      </Modal>

      {/* Module Edit Modal */}
      <Modal
        open={moduleModalOpen}
        onClose={() => setModuleModalOpen(false)}
        title="Edit Modul"
      >
        <form onSubmit={handleSaveModule} className="space-y-3">
          <div>
            <label htmlFor="edit-module-title" className="block text-[12px] font-medium mb-1">
              Judul Modul
            </label>
            <Input
              id="edit-module-title"
              name="title"
              value={editModTitle}
              onChange={(e) => setEditModTitle(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="edit-module-order" className="block text-[12px] font-medium mb-1">
              Urutan (orderIndex)
            </label>
            <Input
              id="edit-module-order"
              name="orderIndex"
              type="number"
              min={0}
              value={editModOrder}
              onChange={(e) => setEditModOrder(e.target.value)}
              className="tabular-nums"
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModuleModalOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit">Simpan Modul</Button>
          </div>
        </form>
      </Modal>

      {/* Lesson Edit Modal */}
      <Modal
        open={lessonModalOpen}
        onClose={() => setLessonModalOpen(false)}
        title="Edit Lesson"
      >
        <form onSubmit={handleSaveLesson} className="space-y-3">
          <div>
            <label htmlFor="edit-lesson-title" className="block text-[12px] font-medium mb-1">
              Judul Lesson
            </label>
            <Input
              id="edit-lesson-title"
              name="title"
              value={editLessonTitle}
              onChange={(e) => setEditLessonTitle(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="edit-lesson-slug" className="block text-[12px] font-medium mb-1">
              Slug
            </label>
            <Input
              id="edit-lesson-slug"
              name="slug"
              spellCheck={false}
              value={editLessonSlug}
              onChange={(e) => setEditLessonSlug(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="edit-lesson-minutes" className="block text-[12px] font-medium mb-1">
                Estimasi Menit
              </label>
              <Input
                id="edit-lesson-minutes"
                name="estimatedReadMinutes"
                type="number"
                min={0}
                value={editLessonMinutes}
                onChange={(e) => setEditLessonMinutes(e.target.value)}
                className="tabular-nums"
                required
              />
            </div>
            <div>
              <label htmlFor="edit-lesson-order" className="block text-[12px] font-medium mb-1">
                Urutan (orderIndex)
              </label>
              <Input
                id="edit-lesson-order"
                name="orderIndex"
                type="number"
                min={0}
                value={editLessonOrder}
                onChange={(e) => setEditLessonOrder(e.target.value)}
                className="tabular-nums"
                required
              />
            </div>
          </div>
          <label
            htmlFor="edit-lesson-preview-free"
            className="flex items-center gap-2 text-[12px] font-medium cursor-pointer"
          >
            <Switch
              id="edit-lesson-preview-free"
              checked={editLessonPreviewFree}
              onCheckedChange={setEditLessonPreviewFree}
            />
            Preview Gratis (terbuka untuk publik)
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setLessonModalOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit">Simpan Lesson</Button>
          </div>
        </form>
      </Modal>

      {/* Block Edit Modal */}
      <Modal
        open={blockModalOpen}
        onClose={() => setBlockModalOpen(false)}
        title="Edit Blok Konten"
      >
        {editingBlock && (
          <form onSubmit={handleSaveBlock} className="space-y-3">
            <div className="flex items-center gap-2 text-[12px]">
              <span className="text-[var(--text-muted)]">Tipe Blok:</span>
              <Badge variant="primary">{editingBlock.blockType}</Badge>
            </div>
            <div>
              <label htmlFor="edit-block-caption" className="block text-[12px] font-medium mb-1">
                Caption / Bahasa / Variant
              </label>
              <Input
                id="edit-block-caption"
                name="caption"
                value={editBlockCaption}
                onChange={(e) => setEditBlockCaption(e.target.value)}
                placeholder="Caption / Bahasa kode / Variant CALLOUT…"
              />
            </div>
            {(editingBlock.blockType === 'IMAGE' ||
              editingBlock.blockType === 'VIDEO') && (
              <div>
                <label htmlFor="edit-block-media" className="block text-[12px] font-medium mb-1">
                  URL Media
                </label>
                <Input
                  id="edit-block-media"
                  name="mediaUrl"
                  spellCheck={false}
                  value={editBlockMedia}
                  onChange={(e) => setEditBlockMedia(e.target.value)}
                  placeholder="https://… (mediaUrl wajib)"
                  required
                />
              </div>
            )}
            {(editingBlock.blockType === 'TEXT' ||
              editingBlock.blockType === 'CODE' ||
              editingBlock.blockType === 'CALLOUT') && (
              <div>
                <label htmlFor="edit-block-text" className="block text-[12px] font-medium mb-1">
                  Konten Teks
                </label>
                <Textarea
                  id="edit-block-text"
                  name="textContent"
                  rows={4}
                  value={editBlockText}
                  onChange={(e) => setEditBlockText(e.target.value)}
                  placeholder="Isi textContent…"
                  required
                />
              </div>
            )}
            <div>
              <label htmlFor="edit-block-order" className="block text-[12px] font-medium mb-1">
                Urutan (orderIndex)
              </label>
              <Input
                id="edit-block-order"
                name="orderIndex"
                type="number"
                min={0}
                value={editBlockOrder}
                onChange={(e) => setEditBlockOrder(e.target.value)}
                className="tabular-nums"
                required
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setBlockModalOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit">Simpan Blok</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
