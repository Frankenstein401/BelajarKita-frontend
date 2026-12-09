import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Edit3, FileQuestion } from 'lucide-react';
import { tryoutService } from '@/services/tryout.service';
import { useToast } from '@/contexts/ToastContext';
import { getErrorMessage } from '@/lib/api';
import { slugify } from '@/lib/format';
import type {
  LearningProgram,
  QuestionType,
  SanitizedTryoutOption,
  SanitizedTryoutQuestion,
  TryoutPackage,
  TryoutSubtest,
  UpdateOptionDto,
  UpdateQuestionDto,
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

const OPTION_LABELS = ['A', 'B', 'C', 'D', 'E', 'F'];

interface DraftOptionItem {
  optionLabel: string;
  optionText: string;
  imageUrl: string;
  isCorrect: boolean;
}

export function AdminTryoutsPanel() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [selectedPkgId, setSelectedPkgId] = useState<number | null>(null);
  const [selectedSubtestId, setSelectedSubtestId] = useState<number | null>(null);

  // Program form & edit modal
  const [progName, setProgName] = useState('');
  const [programModalOpen, setProgramModalOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState<LearningProgram | null>(null);
  const [editProgName, setEditProgName] = useState('');
  const [editProgSlug, setEditProgSlug] = useState('');
  const [editProgDesc, setEditProgDesc] = useState('');
  const [editProgActive, setEditProgActive] = useState(true);

  // Package modal
  const [pkgModalOpen, setPkgModalOpen] = useState(false);
  const [editingPkg, setEditingPkg] = useState<TryoutPackage | null>(null);
  const [pkgProgramId, setPkgProgramId] = useState('');
  const [pkgTitle, setPkgTitle] = useState('');
  const [pkgDesc, setPkgDesc] = useState('');
  const [pkgDuration, setPkgDuration] = useState('90');
  const [pkgFree, setPkgFree] = useState(true);
  const [pkgActive, setPkgActive] = useState(true);

  // Subtest form & edit modal
  const [subName, setSubName] = useState('');
  const [subDuration, setSubDuration] = useState('30');
  const [subtestModalOpen, setSubtestModalOpen] = useState(false);
  const [editingSubtest, setEditingSubtest] = useState<TryoutSubtest | null>(null);
  const [editSubName, setEditSubName] = useState('');
  const [editSubDuration, setEditSubDuration] = useState('30');
  const [editSubQuestionCount, setEditSubQuestionCount] = useState('0');
  const [editSubOrder, setEditSubOrder] = useState('0');

  // Question creator
  const [qText, setQText] = useState('');
  const [qImageUrl, setQImageUrl] = useState('');
  const [qType, setQType] = useState<QuestionType>('MULTIPLE_CHOICE');
  const [qWeight, setQWeight] = useState('1');
  const [qExplanation, setQExplanation] = useState('');
  const [qOptions, setQOptions] = useState<DraftOptionItem[]>([
    { optionLabel: 'A', optionText: '', imageUrl: '', isCorrect: true },
    { optionLabel: 'B', optionText: '', imageUrl: '', isCorrect: false },
    { optionLabel: 'C', optionText: '', imageUrl: '', isCorrect: false },
    { optionLabel: 'D', optionText: '', imageUrl: '', isCorrect: false },
  ]);

  // Question edit modal
  const [questionModalOpen, setQuestionModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] =
    useState<SanitizedTryoutQuestion | null>(null);
  const [editQText, setEditQText] = useState('');
  const [editQImageUrl, setEditQImageUrl] = useState('');
  const [editQType, setEditQType] = useState<QuestionType>('MULTIPLE_CHOICE');
  const [editQWeight, setEditQWeight] = useState('1');
  const [editQExplanation, setEditQExplanation] = useState('');
  const [editQOrder, setEditQOrder] = useState('0');

  // Option edit modal
  const [optionModalOpen, setOptionModalOpen] = useState(false);
  const [editingOption, setEditingOption] =
    useState<SanitizedTryoutOption | null>(null);
  const [editOptLabel, setEditOptLabel] = useState('');
  const [editOptText, setEditOptText] = useState('');
  const [editOptImageUrl, setEditOptImageUrl] = useState('');
  const [editOptCorrectMode, setEditOptCorrectMode] = useState<
    'unchanged' | 'true' | 'false'
  >('unchanged');

  const {
    data: programsRes,
    isLoading: programsLoading,
    isError: programsError,
    refetch: refetchPrograms,
    isFetching: programsFetching,
  } = useQuery({
    queryKey: ['admin', 'programs'],
    queryFn: () => tryoutService.listPrograms({ page: 1, limit: 50 }),
  });

  const {
    data: packagesRes,
    isLoading: packagesLoading,
    isError: packagesError,
    refetch: refetchPackages,
    isFetching: packagesFetching,
  } = useQuery({
    queryKey: ['admin', 'packages'],
    queryFn: () => tryoutService.listPackages({ page: 1, limit: 100 }),
  });

  const {
    data: pkgDetail,
    isLoading: pkgDetailLoading,
    isError: pkgDetailError,
    refetch: refetchPkgDetail,
    isFetching: pkgDetailFetching,
  } = useQuery({
    queryKey: ['admin', 'package-detail', selectedPkgId],
    queryFn: () => tryoutService.getPackage(selectedPkgId!),
    enabled: Boolean(selectedPkgId),
  });

  const {
    data: questions,
    isLoading: questionsLoading,
    isError: questionsError,
    refetch: refetchQuestions,
    isFetching: questionsFetching,
  } = useQuery({
    queryKey: ['admin', 'subtest-questions', selectedSubtestId],
    queryFn: () => tryoutService.listQuestions(selectedSubtestId!),
    enabled: Boolean(selectedSubtestId),
  });

  const programs = programsRes?.data ?? [];
  const packages = packagesRes?.data ?? [];

  const handleAddProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!progName.trim()) return;
    try {
      await tryoutService.createProgram({
        name: progName.trim(),
        slug: slugify(progName),
        isActive: true,
      });
      setProgName('');
      toast.success('Program belajar dibuat');
      await queryClient.invalidateQueries({ queryKey: ['admin', 'programs'] });
      await queryClient.invalidateQueries({ queryKey: ['tryout-programs'] });
    } catch (err) {
      toast.error('Gagal membuat program', getErrorMessage(err));
    }
  };

  const openProgramModal = (prog: LearningProgram) => {
    setEditingProgram(prog);
    setEditProgName(prog.name);
    setEditProgSlug(prog.slug);
    setEditProgDesc(prog.description ?? '');
    setEditProgActive(prog.isActive);
    setProgramModalOpen(true);
  };

  const handleSaveProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProgram || !editProgName.trim()) return;
    try {
      await tryoutService.updateProgram(editingProgram.id, {
        name: editProgName.trim(),
        ...(editProgSlug.trim() ? { slug: editProgSlug.trim() } : {}),
        description: editProgDesc.trim(),
        isActive: editProgActive,
      });
      setProgramModalOpen(false);
      toast.success('Program belajar diperbarui');
      await queryClient.invalidateQueries({ queryKey: ['admin', 'programs'] });
      await queryClient.invalidateQueries({ queryKey: ['tryout-programs'] });
    } catch (err) {
      toast.error('Gagal memperbarui program', getErrorMessage(err));
    }
  };

  const openPkgModal = (pkg?: TryoutPackage) => {
    if (pkg) {
      setEditingPkg(pkg);
      setPkgProgramId(String(pkg.programId));
      setPkgTitle(pkg.title);
      setPkgDesc(pkg.description);
      setPkgDuration(String(pkg.totalDurationMinutes));
      setPkgFree(pkg.isFree);
      setPkgActive(pkg.isActive);
    } else {
      setEditingPkg(null);
      setPkgProgramId(programs[0] ? String(programs[0].id) : '');
      setPkgTitle('');
      setPkgDesc('');
      setPkgDuration('90');
      setPkgFree(true);
      setPkgActive(true);
    }
    setPkgModalOpen(true);
  };

  const handleSavePkg = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      programId: Number(pkgProgramId),
      title: pkgTitle.trim(),
      description: pkgDesc.trim(),
      totalDurationMinutes: Math.max(1, Math.trunc(Number(pkgDuration) || 60)),
      isFree: pkgFree,
      isActive: pkgActive,
    };

    try {
      if (editingPkg) {
        await tryoutService.updatePackage(editingPkg.id, payload);
        toast.success('Paket tryout diperbarui');
      } else {
        const created = await tryoutService.createPackage(payload);
        setSelectedPkgId(created.id);
        toast.success('Paket tryout dibuat');
      }
      setPkgModalOpen(false);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'packages'] });
      await queryClient.invalidateQueries({ queryKey: ['tryout-packages'] });
      if (editingPkg && selectedPkgId === editingPkg.id) {
        await queryClient.invalidateQueries({
          queryKey: ['admin', 'package-detail', editingPkg.id],
        });
      }
    } catch (err) {
      toast.error('Gagal menyimpan paket', getErrorMessage(err));
    }
  };

  const handleDeletePkg = async (pkgId: number) => {
    try {
      await tryoutService.removePackage(pkgId);
      if (selectedPkgId === pkgId) {
        setSelectedPkgId(null);
        setSelectedSubtestId(null);
      }
      toast.success('Paket tryout dihapus');
      await queryClient.invalidateQueries({ queryKey: ['admin', 'packages'] });
      await queryClient.invalidateQueries({ queryKey: ['tryout-packages'] });
    } catch (err) {
      toast.error('Gagal menghapus paket', getErrorMessage(err));
    }
  };

  const handleAddSubtest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPkgId || !subName.trim()) return;
    try {
      const created = await tryoutService.createSubtest(selectedPkgId, {
        subtestName: subName.trim(),
        durationMinutes: Math.max(1, Math.trunc(Number(subDuration) || 30)),
      });
      setSubName('');
      setSelectedSubtestId(created.id);
      toast.success('Subtes ditambahkan');
      await queryClient.invalidateQueries({
        queryKey: ['admin', 'package-detail', selectedPkgId],
      });
    } catch (err) {
      toast.error('Gagal menambah subtes', getErrorMessage(err));
    }
  };

  const openSubtestModal = (sub: TryoutSubtest) => {
    setEditingSubtest(sub);
    setEditSubName(sub.subtestName);
    setEditSubDuration(String(sub.durationMinutes));
    setEditSubQuestionCount(String(sub.questionCount));
    setEditSubOrder(String(sub.orderIndex));
    setSubtestModalOpen(true);
  };

  const handleSaveSubtest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSubtest || !editSubName.trim()) return;
    try {
      await tryoutService.updateSubtest(editingSubtest.id, {
        subtestName: editSubName.trim(),
        durationMinutes: Math.max(1, Math.trunc(Number(editSubDuration) || 30)),
        questionCount: Math.max(0, Math.trunc(Number(editSubQuestionCount) || 0)),
        orderIndex: Math.max(0, Math.trunc(Number(editSubOrder) || 0)),
      });
      setSubtestModalOpen(false);
      toast.success('Subtes diperbarui');
      await queryClient.invalidateQueries({
        queryKey: ['admin', 'package-detail', selectedPkgId],
      });
    } catch (err) {
      toast.error('Gagal memperbarui subtes', getErrorMessage(err));
    }
  };

  const handleDeleteSubtest = async (subId: number) => {
    try {
      await tryoutService.removeSubtest(subId);
      if (selectedSubtestId === subId) setSelectedSubtestId(null);
      toast.success('Subtes dihapus');
      await queryClient.invalidateQueries({
        queryKey: ['admin', 'package-detail', selectedPkgId],
      });
    } catch (err) {
      toast.error('Gagal menghapus subtes', getErrorMessage(err));
    }
  };

  const handleQTypeChange = (nextType: QuestionType) => {
    setQType(nextType);
    if (nextType === 'MULTIPLE_CHOICE') {
      setQOptions((prev) => {
        const firstCorrectIdx = prev.findIndex((o) => o.isCorrect);
        const targetIdx = firstCorrectIdx >= 0 ? firstCorrectIdx : 0;
        return prev.map((o, idx) => ({ ...o, isCorrect: idx === targetIdx }));
      });
    }
  };

  const handleAddDraftOption = () => {
    if (qOptions.length >= OPTION_LABELS.length) return;
    const nextLabel = OPTION_LABELS[qOptions.length];
    setQOptions((prev) => [
      ...prev,
      { optionLabel: nextLabel, optionText: '', imageUrl: '', isCorrect: false },
    ]);
  };

  const handleRemoveDraftOption = (idx: number) => {
    if (qOptions.length <= 1) return;
    setQOptions((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      if (qType === 'MULTIPLE_CHOICE' && !next.some((o) => o.isCorrect)) {
        return next.map((o, i) => ({
          ...o,
          optionLabel: OPTION_LABELS[i] ?? o.optionLabel,
          isCorrect: i === 0,
        }));
      }
      return next.map((o, i) => ({
        ...o,
        optionLabel: OPTION_LABELS[i] ?? o.optionLabel,
      }));
    });
  };

  const handleCreateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubtestId) return;
    const activeOptions = qOptions.filter((o) => o.optionText.trim().length > 0);
    if (activeOptions.length === 0) {
      toast.error('Soal harus memiliki minimal satu pilihan jawaban');
      return;
    }

    const correctCount = activeOptions.filter((o) => o.isCorrect).length;
    if (qType === 'MULTIPLE_CHOICE' && correctCount !== 1) {
      toast.error(
        'Soal MULTIPLE_CHOICE harus memiliki tepat satu pilihan jawaban yang benar',
      );
      return;
    }
    if (qType === 'COMPLEX_MULTIPLE_CHOICE' && correctCount < 1) {
      toast.error(
        'Soal COMPLEX_MULTIPLE_CHOICE harus memiliki minimal satu pilihan jawaban yang benar',
      );
      return;
    }

    try {
      await tryoutService.createQuestion(selectedSubtestId, {
        questionText: qText.trim(),
        ...(qImageUrl.trim() ? { imageUrl: qImageUrl.trim() } : {}),
        questionType: qType,
        difficultyWeight: Math.max(0, Number(qWeight) || 1),
        ...(qExplanation.trim() ? { explanationText: qExplanation.trim() } : {}),
        options: activeOptions.map((o) => ({
          optionLabel: o.optionLabel,
          optionText: o.optionText.trim(),
          ...(o.imageUrl.trim() ? { imageUrl: o.imageUrl.trim() } : {}),
          isCorrect: o.isCorrect,
        })),
      });
      setQText('');
      setQImageUrl('');
      setQExplanation('');
      setQOptions((prev) =>
        prev.map((o, idx) => ({
          ...o,
          optionText: '',
          imageUrl: '',
          isCorrect: idx === 0,
        })),
      );
      toast.success('Soal baru ditambahkan');
      await queryClient.invalidateQueries({
        queryKey: ['admin', 'subtest-questions', selectedSubtestId],
      });
      await queryClient.invalidateQueries({
        queryKey: ['admin', 'package-detail', selectedPkgId],
      });
    } catch (err) {
      toast.error('Gagal menambah soal', getErrorMessage(err));
    }
  };

  const openQuestionModal = (q: SanitizedTryoutQuestion) => {
    setEditingQuestion(q);
    setEditQText(q.questionText);
    setEditQImageUrl(q.imageUrl ?? '');
    setEditQType(q.questionType);
    setEditQWeight(String(q.difficultyWeight));
    setEditQExplanation('');
    setEditQOrder(String(q.orderIndex));
    setQuestionModalOpen(true);
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQuestion || !editQText.trim()) return;
    const payload: UpdateQuestionDto = {
      questionText: editQText.trim(),
      questionType: editQType,
      difficultyWeight: Math.max(0, Number(editQWeight) || 1),
      orderIndex: Math.max(0, Math.trunc(Number(editQOrder) || 0)),
      ...(editQImageUrl.trim() ? { imageUrl: editQImageUrl.trim() } : {}),
      ...(editQExplanation.trim()
        ? { explanationText: editQExplanation.trim() }
        : {}),
    };
    try {
      await tryoutService.updateQuestion(editingQuestion.id, payload);
      setQuestionModalOpen(false);
      toast.success('Soal diperbarui');
      await queryClient.invalidateQueries({
        queryKey: ['admin', 'subtest-questions', selectedSubtestId],
      });
    } catch (err) {
      toast.error('Gagal memperbarui soal', getErrorMessage(err));
    }
  };

  const handleDeleteQuestion = async (questionId: number) => {
    try {
      await tryoutService.removeQuestion(questionId);
      toast.success('Soal dihapus');
      await queryClient.invalidateQueries({
        queryKey: ['admin', 'subtest-questions', selectedSubtestId],
      });
      await queryClient.invalidateQueries({
        queryKey: ['admin', 'package-detail', selectedPkgId],
      });
    } catch (err) {
      toast.error('Gagal menghapus soal', getErrorMessage(err));
    }
  };

  const openOptionModal = (opt: SanitizedTryoutOption) => {
    setEditingOption(opt);
    setEditOptLabel(opt.optionLabel);
    setEditOptText(opt.optionText);
    setEditOptImageUrl(opt.imageUrl ?? '');
    setEditOptCorrectMode('unchanged');
    setOptionModalOpen(true);
  };

  const handleSaveOption = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOption || !editOptText.trim() || !editOptLabel.trim()) return;
    const payload: UpdateOptionDto = {
      optionLabel: editOptLabel.trim(),
      optionText: editOptText.trim(),
      ...(editOptImageUrl.trim() ? { imageUrl: editOptImageUrl.trim() } : {}),
      ...(editOptCorrectMode === 'true'
        ? { isCorrect: true }
        : editOptCorrectMode === 'false'
          ? { isCorrect: false }
          : {}),
    };
    try {
      await tryoutService.updateOption(editingOption.id, payload);
      setOptionModalOpen(false);
      toast.success('Opsi jawaban diperbarui');
      await queryClient.invalidateQueries({
        queryKey: ['admin', 'subtest-questions', selectedSubtestId],
      });
    } catch (err) {
      toast.error('Gagal memperbarui opsi jawaban', getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      {/* Program & Package Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
          <h3 className="text-[13px] font-semibold">
            Program Belajar (<span className="tabular-nums">{programs.length}</span>)
          </h3>
          <form onSubmit={handleAddProgram} className="flex gap-1.5">
            <label htmlFor="new-program-name" className="sr-only">
              Nama program belajar baru
            </label>
            <Input
              id="new-program-name"
              name="programName"
              value={progName}
              onChange={(e) => setProgName(e.target.value)}
              placeholder="Nama program (mis. UTBK SNBT)"
              className="h-8 text-[12px]"
            />
            <Button type="submit" size="sm" aria-label="Tambah program belajar">
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            </Button>
          </form>

          {programsLoading ? (
            <div className="space-y-1.5" aria-busy="true" aria-label="Memuat program belajar">
              <div className="h-10 rounded-lg bg-muted" />
              <div className="h-10 rounded-lg bg-muted" />
            </div>
          ) : programsError ? (
            <QueryErrorState
              title="Gagal memuat program belajar"
              onRetry={() => void refetchPrograms()}
              isRetrying={programsFetching}
              className="py-6"
            />
          ) : programs.length === 0 ? (
            <EmptyState
              title="Belum ada program belajar"
              description="Tambahkan program pertama di atas."
              className="py-6"
            />
          ) : (
            <div className="space-y-1.5 max-h-52 overflow-y-auto overscroll-contain">
              {programs.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-[12px]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-medium truncate">{p.name}</div>
                    <div className="text-[11px] text-[var(--text-muted)] truncate">
                      {p.slug}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Badge variant={p.isActive ? 'success' : 'neutral'}>
                      {p.isActive ? 'Aktif' : 'Nonaktif'}
                    </Badge>
                    <button
                      type="button"
                      aria-label={`Edit program ${p.name}`}
                      onClick={() => openProgramModal(p)}
                      className={ICON_BTN_CLS}
                    >
                      <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[13px] font-semibold">
              Paket Tryout (<span className="tabular-nums">{packages.length}</span>)
            </h3>
            <Button
              size="sm"
              disabled={programs.length === 0}
              onClick={() => openPkgModal()}
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Paket Baru
            </Button>
          </div>

          {packagesLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" aria-busy="true" aria-label="Memuat paket tryout">
              <div className="h-16 rounded-lg bg-muted" />
              <div className="h-16 rounded-lg bg-muted" />
            </div>
          ) : packagesError ? (
            <QueryErrorState
              title="Gagal memuat paket tryout"
              onRetry={() => void refetchPackages()}
              isRetrying={packagesFetching}
              className="py-6"
            />
          ) : packages.length === 0 ? (
            <EmptyState
              title="Belum ada paket tryout"
              description="Buat paket tryout baru untuk mulai menyusun subtes."
              className="py-8"
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto overscroll-contain">
              {packages.map((pkg) => {
                const isSelected = selectedPkgId === pkg.id;
                return (
                  <div
                    key={pkg.id}
                    className={cn(
                      'flex items-start justify-between gap-2 rounded-lg border p-2.5 transition-[color,background-color,border-color] duration-150 ease-[var(--ease-ui)]',
                      isSelected
                        ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)]/50'
                        : 'border-[var(--border-subtle)] hover:bg-[var(--bg-sidebar)]',
                    )}
                  >
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        setSelectedPkgId(pkg.id);
                        setSelectedSubtestId(null);
                      }}
                      className="flex-1 min-w-0 rounded-md px-1 py-0.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <div className="text-[13px] font-semibold truncate text-[var(--text-primary)]">
                        {pkg.title}
                      </div>
                      <div className="mt-1 text-[11px] text-[var(--text-muted)] tabular-nums">
                        {pkg.totalDurationMinutes} mnt •{' '}
                        {pkg.isFree ? 'Gratis' : 'Premium'}
                      </div>
                    </button>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        aria-label={`Edit paket ${pkg.title}`}
                        onClick={() => openPkgModal(pkg)}
                        className={ICON_BTN_CLS}
                      >
                        <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Hapus paket ${pkg.title}`}
                        onClick={() => void handleDeletePkg(pkg.id)}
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
      </div>

      {/* Subtests + Split-Panel Question Editor */}
      {selectedPkgId && (
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-5">
          {pkgDetailLoading ? (
            <div className="space-y-3" aria-busy="true" aria-label="Memuat detail paket">
              <div className="h-10 rounded-lg bg-muted" />
              <div className="h-24 rounded-lg bg-muted" />
            </div>
          ) : pkgDetailError || !pkgDetail ? (
            <QueryErrorState
              title="Gagal memuat detail paket tryout"
              onRetry={() => void refetchPkgDetail()}
              isRetrying={pkgDetailFetching}
              className="py-8"
            />
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
                <div>
                  <h3 className="text-[14px] font-semibold">
                    Subtes &amp; Bank Soal: {pkgDetail.title}
                  </h3>
                  <p className="text-[12px] text-[var(--text-muted)]">
                    Pilih subtes di bawah untuk menambah dan mengelola soal.
                  </p>
                </div>
                <form onSubmit={handleAddSubtest} className="flex items-center gap-2">
                  <label htmlFor="new-subtest-name" className="sr-only">
                    Nama subtes baru
                  </label>
                  <Input
                    id="new-subtest-name"
                    name="subtestName"
                    value={subName}
                    onChange={(e) => setSubName(e.target.value)}
                    placeholder="Nama subtes baru…"
                    className="h-8 w-44 text-[12px]"
                  />
                  <label htmlFor="new-subtest-duration" className="sr-only">
                    Durasi subtes (menit)
                  </label>
                  <Input
                    id="new-subtest-duration"
                    name="durationMinutes"
                    type="number"
                    min={1}
                    value={subDuration}
                    onChange={(e) => setSubDuration(e.target.value)}
                    className="h-8 w-20 text-[12px] tabular-nums"
                    title="Durasi menit"
                  />
                  <Button type="submit" size="sm">
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    Subtes
                  </Button>
                </form>
              </div>

              {pkgDetail.subtests.length === 0 ? (
                <EmptyState
                  title="Belum ada subtes"
                  description="Tambahkan subtes baru pada form di atas."
                  className="py-6"
                />
              ) : (
                <div className="flex flex-wrap gap-2">
                  {pkgDetail.subtests.map((sub) => {
                    const isSelected = selectedSubtestId === sub.id;
                    return (
                      <div
                        key={sub.id}
                        className={cn(
                          'inline-flex items-center gap-1 rounded-lg border p-1 text-[12px] font-medium transition-[color,background-color,border-color] duration-150 ease-[var(--ease-ui)]',
                          isSelected
                            ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]'
                            : 'border-[var(--border-subtle)] hover:bg-[var(--bg-sidebar)]',
                        )}
                      >
                        <button
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => setSelectedSubtestId(sub.id)}
                          className="rounded-md px-2 py-1 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring tabular-nums"
                        >
                          {sub.subtestName} ({sub.durationMinutes} mnt)
                        </button>
                        <button
                          type="button"
                          aria-label={`Edit subtes ${sub.subtestName}`}
                          onClick={() => openSubtestModal(sub)}
                          className={ICON_BTN_CLS}
                        >
                          <Edit3 className="w-3 h-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Hapus subtes ${sub.subtestName}`}
                          onClick={() => void handleDeleteSubtest(sub.id)}
                          className={DANGER_ICON_BTN_CLS}
                        >
                          <Trash2 className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {!selectedSubtestId ? (
                <EmptyState
                  icon={<FileQuestion className="w-5 h-5" />}
                  title="Pilih salah satu subtes di atas"
                />
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2">
                  {/* Left: Question Composer + List */}
                  <div className="lg:col-span-7 space-y-4">
                    <form
                      onSubmit={handleCreateQuestion}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-sidebar)]/60 p-4 space-y-3"
                    >
                      <h4 className="text-[13px] font-semibold">Tambah Soal Baru</h4>
                      <div>
                        <label htmlFor="q-text" className="block text-[12px] font-medium mb-1">
                          Teks Pertanyaan
                        </label>
                        <Textarea
                          id="q-text"
                          name="questionText"
                          rows={3}
                          value={qText}
                          onChange={(e) => setQText(e.target.value)}
                          placeholder="Tulis pertanyaan soal di sini…"
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="q-image-url" className="block text-[12px] font-medium mb-1">
                          URL Gambar Soal (opsional)
                        </label>
                        <Input
                          id="q-image-url"
                          name="imageUrl"
                          spellCheck={false}
                          value={qImageUrl}
                          onChange={(e) => setQImageUrl(e.target.value)}
                          placeholder="https://…/gambar-soal.png"
                          className="h-8 text-[12px]"
                        />
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12px] font-medium">
                            Pilihan Jawaban (centang yang benar)
                          </span>
                          {qOptions.length < OPTION_LABELS.length && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={handleAddDraftOption}
                            >
                              <Plus className="w-3 h-3" aria-hidden="true" />
                              Tambah Opsi
                            </Button>
                          )}
                        </div>
                        {qOptions.map((opt, idx) => (
                          <div
                            key={opt.optionLabel}
                            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 space-y-1.5"
                          >
                            <div className="flex items-center gap-2">
                              <input
                                id={`q-opt-correct-${idx}`}
                                type={qType === 'MULTIPLE_CHOICE' ? 'radio' : 'checkbox'}
                                name="correctOption"
                                aria-label={`Tandai opsi ${opt.optionLabel} sebagai benar`}
                                checked={opt.isCorrect}
                                onChange={(e) => {
                                  const checked = e.target.checked;
                                  setQOptions((prev) =>
                                    prev.map((o, i) => {
                                      if (qType === 'MULTIPLE_CHOICE') {
                                        return { ...o, isCorrect: i === idx };
                                      }
                                      return i === idx ? { ...o, isCorrect: checked } : o;
                                    }),
                                  );
                                }}
                                className="h-4 w-4 accent-[var(--color-primary)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              />
                              <label
                                htmlFor={`q-opt-text-${idx}`}
                                className="w-5 text-[12px] font-semibold tabular-nums"
                              >
                                {opt.optionLabel}.
                              </label>
                              <Input
                                id={`q-opt-text-${idx}`}
                                name={`optionText_${opt.optionLabel}`}
                                value={opt.optionText}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setQOptions((prev) =>
                                    prev.map((o, i) =>
                                      i === idx ? { ...o, optionText: val } : o,
                                    ),
                                  );
                                }}
                                placeholder={`Teks opsi ${opt.optionLabel}`}
                                className="h-8 text-[12px] flex-1"
                              />
                              {qOptions.length > 1 && (
                                <button
                                  type="button"
                                  aria-label={`Hapus baris opsi ${opt.optionLabel}`}
                                  onClick={() => handleRemoveDraftOption(idx)}
                                  className={DANGER_ICON_BTN_CLS}
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              )}
                            </div>
                            <div className="pl-7">
                              <label
                                htmlFor={`q-opt-image-${idx}`}
                                className="sr-only"
                              >
                                URL gambar opsi {opt.optionLabel}
                              </label>
                              <Input
                                id={`q-opt-image-${idx}`}
                                name={`optionImage_${opt.optionLabel}`}
                                spellCheck={false}
                                value={opt.imageUrl}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setQOptions((prev) =>
                                    prev.map((o, i) =>
                                      i === idx ? { ...o, imageUrl: val } : o,
                                    ),
                                  );
                                }}
                                placeholder={`URL gambar opsi ${opt.optionLabel} (opsional)…`}
                                className="h-7 text-[11px]"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                      <div>
                        <label htmlFor="q-explanation" className="block text-[12px] font-medium mb-1">
                          Pembahasan (opsional)
                        </label>
                        <Textarea
                          id="q-explanation"
                          name="explanationText"
                          rows={2}
                          value={qExplanation}
                          onChange={(e) => setQExplanation(e.target.value)}
                          placeholder="Pembahasan / explanationText (opsional)…"
                        />
                      </div>
                      <Button type="submit" size="sm">
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        Simpan Soal
                      </Button>
                    </form>

                    <div className="space-y-2">
                      <h4 className="text-[13px] font-semibold">
                        Daftar Soal Tersimpan (<span className="tabular-nums">{questions?.length ?? 0}</span>)
                      </h4>

                      {questionsLoading ? (
                        <div className="space-y-2" aria-busy="true" aria-label="Memuat daftar soal">
                          <div className="h-20 rounded-lg bg-muted" />
                          <div className="h-20 rounded-lg bg-muted" />
                        </div>
                      ) : questionsError ? (
                        <QueryErrorState
                          title="Gagal memuat daftar soal"
                          onRetry={() => void refetchQuestions()}
                          isRetrying={questionsFetching}
                          className="py-6"
                        />
                      ) : !questions || questions.length === 0 ? (
                        <EmptyState
                          title="Belum ada soal pada subtes ini"
                          description="Gunakan form di atas untuk menambahkan soal pertama."
                          className="py-6"
                        />
                      ) : (
                        questions.map((q, idx) => (
                          <div
                            key={q.id}
                            className="rounded-lg border border-[var(--border-subtle)] p-3.5 space-y-2.5"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="space-y-1 min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <Badge variant="primary" className="tabular-nums">
                                    #{idx + 1}
                                  </Badge>
                                  <Badge variant="neutral">{q.questionType}</Badge>
                                  <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                                    Bobot {q.difficultyWeight}
                                  </span>
                                </div>
                                <p className="text-[13px] line-clamp-2">{q.questionText}</p>
                                {q.imageUrl && (
                                  <img
                                    src={q.imageUrl}
                                    alt={`Ilustrasi soal nomor ${idx + 1}`}
                                    width={96}
                                    height={64}
                                    className="mt-1.5 h-16 w-24 rounded-lg border border-[var(--border-subtle)] object-cover"
                                  />
                                )}
                              </div>
                              <div className="flex items-center gap-0.5 shrink-0">
                                <button
                                  type="button"
                                  aria-label={`Edit soal nomor ${idx + 1}`}
                                  onClick={() => openQuestionModal(q)}
                                  className={ICON_BTN_CLS}
                                >
                                  <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Hapus soal nomor ${idx + 1}`}
                                  onClick={() => void handleDeleteQuestion(q.id)}
                                  className={DANGER_ICON_BTN_CLS}
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </div>

                            {q.options && q.options.length > 0 && (
                              <div className="space-y-1 pt-2 border-t border-[var(--border-subtle)]">
                                {q.options.map((opt) => (
                                  <div
                                    key={opt.id}
                                    className="flex items-center justify-between gap-2 rounded-lg bg-[var(--bg-sidebar)]/60 px-2.5 py-1.5 text-[11px]"
                                  >
                                    <div className="flex items-center gap-2 min-w-0">
                                      <span className="font-semibold tabular-nums shrink-0">
                                        {opt.optionLabel}.
                                      </span>
                                      <span className="truncate">{opt.optionText}</span>
                                      {opt.imageUrl && (
                                        <img
                                          src={opt.imageUrl}
                                          alt={`Gambar opsi ${opt.optionLabel}`}
                                          width={32}
                                          height={24}
                                          className="h-6 w-8 rounded border border-[var(--border-subtle)] object-cover shrink-0"
                                        />
                                      )}
                                    </div>
                                    <button
                                      type="button"
                                      aria-label={`Edit opsi ${opt.optionLabel} pada soal ${idx + 1}`}
                                      onClick={() => openOptionModal(opt)}
                                      className={ICON_BTN_CLS}
                                    >
                                      <Edit3 className="w-3 h-3" aria-hidden="true" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Right: Question Settings Panel */}
                  <div className="lg:col-span-5 space-y-3">
                    <h4 className="text-[13px] font-semibold">Pengaturan Soal</h4>
                    <div className="rounded-lg border border-[var(--color-primary)]/50 bg-[var(--bg-surface)] p-4 space-y-3">
                      <div>
                        <label htmlFor="q-type" className="block text-[12px] font-medium mb-1">
                          Tipe Soal
                        </label>
                        <Select
                          id="q-type"
                          name="questionType"
                          value={qType}
                          onChange={(e) =>
                            handleQTypeChange(e.target.value as QuestionType)
                          }
                          className="w-full"
                        >
                          <option value="MULTIPLE_CHOICE">
                            MULTIPLE_CHOICE (1 jawaban benar)
                          </option>
                          <option value="COMPLEX_MULTIPLE_CHOICE">
                            COMPLEX_MULTIPLE_CHOICE (≥1 benar)
                          </option>
                          <option value="ESSAY">ESSAY (min. 1 opsi acuan)</option>
                        </Select>
                      </div>

                      <div>
                        <label htmlFor="q-weight" className="block text-[12px] font-medium mb-1">
                          Bobot Kesulitan (difficultyWeight)
                        </label>
                        <Input
                          id="q-weight"
                          name="difficultyWeight"
                          type="number"
                          step="0.5"
                          min={0}
                          value={qWeight}
                          onChange={(e) => setQWeight(e.target.value)}
                          className="tabular-nums"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Program Edit Modal */}
      <Modal
        open={programModalOpen}
        onClose={() => setProgramModalOpen(false)}
        title="Edit Program Belajar"
      >
        <form onSubmit={handleSaveProgram} className="space-y-3">
          <div>
            <label htmlFor="edit-program-name" className="block text-[12px] font-medium mb-1">
              Nama Program
            </label>
            <Input
              id="edit-program-name"
              name="name"
              value={editProgName}
              onChange={(e) => setEditProgName(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="edit-program-slug" className="block text-[12px] font-medium mb-1">
              Slug
            </label>
            <Input
              id="edit-program-slug"
              name="slug"
              spellCheck={false}
              value={editProgSlug}
              onChange={(e) => setEditProgSlug(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="edit-program-desc" className="block text-[12px] font-medium mb-1">
              Deskripsi (opsional)
            </label>
            <Textarea
              id="edit-program-desc"
              name="description"
              rows={3}
              value={editProgDesc}
              onChange={(e) => setEditProgDesc(e.target.value)}
            />
          </div>
          <label
            htmlFor="edit-program-active"
            className="flex items-center gap-2 text-[12px] font-medium cursor-pointer"
          >
            <Switch
              id="edit-program-active"
              checked={editProgActive}
              onCheckedChange={setEditProgActive}
            />
            Program Aktif
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setProgramModalOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit">Simpan Program</Button>
          </div>
        </form>
      </Modal>

      {/* Package Create/Edit Modal */}
      <Modal
        open={pkgModalOpen}
        onClose={() => setPkgModalOpen(false)}
        title={editingPkg ? 'Edit Paket Tryout' : 'Buat Paket Tryout Baru'}
      >
        <form onSubmit={handleSavePkg} className="space-y-3">
          <div>
            <label htmlFor="pkg-program-id" className="block text-[12px] font-medium mb-1">
              Program Belajar
            </label>
            <Select
              id="pkg-program-id"
              name="programId"
              value={pkgProgramId}
              onChange={(e) => setPkgProgramId(e.target.value)}
              className="w-full"
              required
            >
              {programs.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label htmlFor="pkg-title" className="block text-[12px] font-medium mb-1">
              Judul Paket
            </label>
            <Input
              id="pkg-title"
              name="title"
              value={pkgTitle}
              onChange={(e) => setPkgTitle(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="pkg-duration" className="block text-[12px] font-medium mb-1">
              Durasi Total (menit)
            </label>
            <Input
              id="pkg-duration"
              name="totalDurationMinutes"
              type="number"
              min={1}
              value={pkgDuration}
              onChange={(e) => setPkgDuration(e.target.value)}
              className="tabular-nums"
              required
            />
          </div>
          <div>
            <label htmlFor="pkg-desc" className="block text-[12px] font-medium mb-1">
              Deskripsi
            </label>
            <Textarea
              id="pkg-desc"
              name="description"
              rows={3}
              value={pkgDesc}
              onChange={(e) => setPkgDesc(e.target.value)}
              required
            />
          </div>
          <div className="flex items-center gap-6 pt-1">
            <label
              htmlFor="pkg-free"
              className="flex items-center gap-2 text-[12px] font-medium cursor-pointer"
            >
              <Switch
                id="pkg-free"
                checked={pkgFree}
                onCheckedChange={setPkgFree}
              />
              Gratis
            </label>
            <label
              htmlFor="pkg-active"
              className="flex items-center gap-2 text-[12px] font-medium cursor-pointer"
            >
              <Switch
                id="pkg-active"
                checked={pkgActive}
                onCheckedChange={setPkgActive}
              />
              Aktif
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setPkgModalOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit">Simpan Paket</Button>
          </div>
        </form>
      </Modal>

      {/* Subtest Edit Modal */}
      <Modal
        open={subtestModalOpen}
        onClose={() => setSubtestModalOpen(false)}
        title="Edit Subtes"
      >
        <form onSubmit={handleSaveSubtest} className="space-y-3">
          <div>
            <label htmlFor="edit-subtest-name" className="block text-[12px] font-medium mb-1">
              Nama Subtes
            </label>
            <Input
              id="edit-subtest-name"
              name="subtestName"
              value={editSubName}
              onChange={(e) => setEditSubName(e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="edit-subtest-duration" className="block text-[12px] font-medium mb-1">
                Durasi (mnt)
              </label>
              <Input
                id="edit-subtest-duration"
                name="durationMinutes"
                type="number"
                min={1}
                value={editSubDuration}
                onChange={(e) => setEditSubDuration(e.target.value)}
                className="tabular-nums"
                required
              />
            </div>
            <div>
              <label htmlFor="edit-subtest-count" className="block text-[12px] font-medium mb-1">
                Target Soal
              </label>
              <Input
                id="edit-subtest-count"
                name="questionCount"
                type="number"
                min={0}
                value={editSubQuestionCount}
                onChange={(e) => setEditSubQuestionCount(e.target.value)}
                className="tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="edit-subtest-order" className="block text-[12px] font-medium mb-1">
                Urutan
              </label>
              <Input
                id="edit-subtest-order"
                name="orderIndex"
                type="number"
                min={0}
                value={editSubOrder}
                onChange={(e) => setEditSubOrder(e.target.value)}
                className="tabular-nums"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setSubtestModalOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit">Simpan Subtes</Button>
          </div>
        </form>
      </Modal>

      {/* Question Edit Modal */}
      <Modal
        open={questionModalOpen}
        onClose={() => setQuestionModalOpen(false)}
        title="Edit Soal Tryout"
      >
        <form onSubmit={handleSaveQuestion} className="space-y-3">
          <div>
            <label htmlFor="edit-q-text" className="block text-[12px] font-medium mb-1">
              Teks Pertanyaan
            </label>
            <Textarea
              id="edit-q-text"
              name="questionText"
              rows={3}
              value={editQText}
              onChange={(e) => setEditQText(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="edit-q-image-url" className="block text-[12px] font-medium mb-1">
              URL Gambar Soal (opsional)
            </label>
            <Input
              id="edit-q-image-url"
              name="imageUrl"
              spellCheck={false}
              value={editQImageUrl}
              onChange={(e) => setEditQImageUrl(e.target.value)}
              placeholder="https://…/gambar-soal.png"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-1">
              <label htmlFor="edit-q-type" className="block text-[12px] font-medium mb-1">
                Tipe Soal
              </label>
              <Select
                id="edit-q-type"
                name="questionType"
                value={editQType}
                onChange={(e) => setEditQType(e.target.value as QuestionType)}
                className="w-full"
              >
                <option value="MULTIPLE_CHOICE">MULTIPLE_CHOICE</option>
                <option value="COMPLEX_MULTIPLE_CHOICE">COMPLEX_MULTIPLE_CHOICE</option>
                <option value="ESSAY">ESSAY</option>
              </Select>
            </div>
            <div>
              <label htmlFor="edit-q-weight" className="block text-[12px] font-medium mb-1">
                Bobot
              </label>
              <Input
                id="edit-q-weight"
                name="difficultyWeight"
                type="number"
                step="0.5"
                min={0}
                value={editQWeight}
                onChange={(e) => setEditQWeight(e.target.value)}
                className="tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="edit-q-order" className="block text-[12px] font-medium mb-1">
                Urutan
              </label>
              <Input
                id="edit-q-order"
                name="orderIndex"
                type="number"
                min={0}
                value={editQOrder}
                onChange={(e) => setEditQOrder(e.target.value)}
                className="tabular-nums"
              />
            </div>
          </div>
          <div>
            <label htmlFor="edit-q-explanation" className="block text-[12px] font-medium mb-1">
              Pembahasan Baru (opsional)
            </label>
            <Textarea
              id="edit-q-explanation"
              name="explanationText"
              rows={2}
              value={editQExplanation}
              onChange={(e) => setEditQExplanation(e.target.value)}
              placeholder="Kosongkan jika tidak ingin mengubah pembahasan yang sudah tersimpan…"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setQuestionModalOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit">Simpan Soal</Button>
          </div>
        </form>
      </Modal>

      {/* Option Edit Modal */}
      <Modal
        open={optionModalOpen}
        onClose={() => setOptionModalOpen(false)}
        title="Edit Opsi Jawaban"
      >
        <form onSubmit={handleSaveOption} className="space-y-3">
          <div className="grid grid-cols-4 gap-3">
            <div className="col-span-1">
              <label htmlFor="edit-opt-label" className="block text-[12px] font-medium mb-1">
                Label
              </label>
              <Input
                id="edit-opt-label"
                name="optionLabel"
                value={editOptLabel}
                onChange={(e) => setEditOptLabel(e.target.value)}
                required
              />
            </div>
            <div className="col-span-3">
              <label htmlFor="edit-opt-text" className="block text-[12px] font-medium mb-1">
                Teks Opsi
              </label>
              <Input
                id="edit-opt-text"
                name="optionText"
                value={editOptText}
                onChange={(e) => setEditOptText(e.target.value)}
                required
              />
            </div>
          </div>
          <div>
            <label htmlFor="edit-opt-image" className="block text-[12px] font-medium mb-1">
              URL Gambar Opsi (opsional)
            </label>
            <Input
              id="edit-opt-image"
              name="imageUrl"
              spellCheck={false}
              value={editOptImageUrl}
              onChange={(e) => setEditOptImageUrl(e.target.value)}
              placeholder="https://…/opsi.png"
            />
          </div>
          <div>
            <label htmlFor="edit-opt-correct" className="block text-[12px] font-medium mb-1">
              Status Jawaban Benar
            </label>
            <Select
              id="edit-opt-correct"
              name="isCorrect"
              value={editOptCorrectMode}
              onChange={(e) =>
                setEditOptCorrectMode(
                  e.target.value as 'unchanged' | 'true' | 'false',
                )
              }
              className="w-full"
            >
              <option value="unchanged">Biarkan sesuai nilai saat ini</option>
              <option value="true">Tandai sebagai Jawaban Benar</option>
              <option value="false">Tandai sebagai Bukan Jawaban Benar</option>
            </Select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOptionModalOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit">Simpan Opsi</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
