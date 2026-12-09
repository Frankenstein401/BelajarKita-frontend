import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Coins, BookOpen, FileQuestion, MessageSquare } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { useUi } from '@/contexts/UiContext';
import { getErrorMessage } from '@/lib/api';
import { buildCreateDiscussionPayload, formatCoinBalance } from '@/lib/format';
import { discussionService } from '@/services/community.service';
import type { DiscussionCategory } from '@/types/api';
import { Button, Input, Modal, Textarea } from '@/components/ui/Primitives';
import { cn } from '@/lib/cn';

const CATEGORY_OPTIONS: Array<{
  id: DiscussionCategory;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'GENERAL', label: 'Diskusi Umum', icon: MessageSquare },
  { id: 'COURSE_LESSON', label: 'Bab Materi', icon: BookOpen },
  { id: 'TRYOUT_QUESTION', label: 'Soal Tryout', icon: FileQuestion },
];

const QUICK_BOUNTY = [0, 10, 25, 50];

export function CreateDiscussionModal() {
  const { user, refreshMe } = useAuth();
  const { createDiscussionOpen, discussionPrefill, closeCreateDiscussion } = useUi();
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<DiscussionCategory>('GENERAL');
  const [tryoutQuestionId, setTryoutQuestionId] = useState('');
  const [lessonId, setLessonId] = useState('');
  const [bountyCoins, setBountyCoins] = useState('0');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!createDiscussionOpen) return;
    setTitle(discussionPrefill?.title ?? '');
    setContent('');
    setCategory(discussionPrefill?.category ?? 'GENERAL');
    setTryoutQuestionId(
      discussionPrefill?.tryoutQuestionId
        ? String(discussionPrefill.tryoutQuestionId)
        : '',
    );
    setLessonId(
      discussionPrefill?.lessonId ? String(discussionPrefill.lessonId) : '',
    );
    setBountyCoins('0');
  }, [createDiscussionOpen, discussionPrefill]);

  const availableCoins = Number(user?.wallet?.balance ?? 0);
  const parsedBounty = Math.max(0, Math.floor(Number(bountyCoins) || 0));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      toast.error('Judul dan isi pertanyaan wajib diisi');
      return;
    }
    const parsedTryoutQuestionId = Number(tryoutQuestionId);
    const parsedLessonId = Number(lessonId);
    if (
      category === 'TRYOUT_QUESTION' &&
      (!Number.isInteger(parsedTryoutQuestionId) || parsedTryoutQuestionId < 1)
    ) {
      toast.error('ID Soal Tryout wajib berupa angka bulat positif');
      return;
    }
    if (
      category === 'COURSE_LESSON' &&
      (!Number.isInteger(parsedLessonId) || parsedLessonId < 1)
    ) {
      toast.error('ID Bab Materi wajib berupa angka bulat positif');
      return;
    }
    if (parsedBounty > availableCoins) {
      toast.error('Saldo koin belum cukup untuk nominal bounty tersebut');
      return;
    }

    setSubmitting(true);
    try {
      const payload = buildCreateDiscussionPayload({
        title,
        content,
        category,
        tryoutQuestionId:
          category === 'TRYOUT_QUESTION' ? Number(tryoutQuestionId) : null,
        lessonId: category === 'COURSE_LESSON' ? Number(lessonId) : null,
        bountyCoins: parsedBounty,
      });
      const created = await discussionService.create(payload);
      toast.success('Pertanyaan berhasil diterbitkan');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['discussions'] }),
        refreshMe(),
      ]);
      closeCreateDiscussion();
      navigate(`/discussions/${created.id}`);
    } catch (err) {
      toast.error('Gagal menerbitkan diskusi', getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={createDiscussionOpen}
      onClose={closeCreateDiscussion}
      title="Tanya Soal atau Buat Diskusi"
      description="Tuliskan pertanyaanmu dengan jelas agar teman belajar dan mentor lebih cepat membantu."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <span className="mb-1.5 block text-[12px] font-bold text-foreground">
            Pilih Topik Pertanyaan
          </span>
          <div className="grid grid-cols-3 gap-2">
            {CATEGORY_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = category === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setCategory(opt.id)}
                  className={cn(
                    'flex min-h-[42px] items-center justify-center gap-1.5 rounded-2xl px-2.5 py-2 text-[12px] font-extrabold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
                    active
                      ? 'bg-[#000000] text-white dark:bg-[#A0FF83] dark:text-[#000000]'
                      : 'bg-[#F4F5FA] text-foreground/80 hover:bg-[#E9D5FF]/50 dark:bg-[#1D202B]',
                  )}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {category === 'TRYOUT_QUESTION' && (
          <div>
            <label
              htmlFor="create-discussion-tryout-question-id"
              className="mb-1.5 block text-[12px] font-bold text-foreground"
            >
              Nomor ID Soal Tryout
            </label>
            <Input
              id="create-discussion-tryout-question-id"
              name="tryoutQuestionId"
              type="number"
              min={1}
              value={tryoutQuestionId}
              onChange={(e) => setTryoutQuestionId(e.target.value)}
              placeholder="Contoh: 12"
              className="rounded-xl tabular-nums"
              required
            />
          </div>
        )}

        {category === 'COURSE_LESSON' && (
          <div>
            <label
              htmlFor="create-discussion-lesson-id"
              className="mb-1.5 block text-[12px] font-bold text-foreground"
            >
              Nomor ID Bab Materi
            </label>
            <Input
              id="create-discussion-lesson-id"
              name="lessonId"
              type="number"
              min={1}
              value={lessonId}
              onChange={(e) => setLessonId(e.target.value)}
              placeholder="Contoh: 1"
              className="rounded-xl tabular-nums"
              required
            />
          </div>
        )}

        <div>
          <label
            htmlFor="create-discussion-title"
            className="mb-1.5 block text-[12px] font-bold text-foreground"
          >
            Judul Pertanyaan (maks. 191 karakter)
          </label>
          <Input
            id="create-discussion-title"
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={191}
            placeholder="Mis. Cara cepat membedakan kontraposisi dan invers pada soal SNBT?"
            className="rounded-xl"
            required
          />
        </div>

        <div>
          <label
            htmlFor="create-discussion-content"
            className="mb-1.5 block text-[12px] font-bold text-foreground"
          >
            Detail Soal &amp; Langkah yang Sudah Dicoba
          </label>
          <Textarea
            id="create-discussion-content"
            name="content"
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Tuliskan konteks soal dan bagian langkah penyelesaian yang masih membingungkan…"
            className="rounded-2xl"
            required
          />
        </div>

        <div className="rounded-2xl border border-[#000000]/10 dark:border-border bg-[#F4F5FA] dark:bg-[#181B26] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="create-discussion-bounty-coins"
              className="inline-flex items-center gap-1.5 text-[12px] font-extrabold text-foreground"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#ED9AFF] text-[#000000]">
                <Coins className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              Hadiah Bounty Koin (Opsional)
            </label>
            <span className="rounded-full bg-white dark:bg-[#232736] px-2.5 py-0.5 text-[11px] font-bold text-foreground tabular-nums">
              Saldo: {formatCoinBalance(availableCoins)} koin
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {QUICK_BOUNTY.map((val) => {
              const active = parsedBounty === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => setBountyCoins(String(val))}
                  className={cn(
                    'rounded-full px-3 py-1 text-[11px] font-extrabold transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring tabular-nums',
                    active
                      ? 'bg-[#ED9AFF] text-[#000000]'
                      : 'bg-white dark:bg-[#232736] text-muted-foreground hover:text-foreground',
                  )}
                >
                  {val === 0 ? 'Tanpa Bounty' : `+${val} Koin`}
                </button>
              );
            })}
          </div>

          <Input
            id="create-discussion-bounty-coins"
            name="bountyCoins"
            type="number"
            min={0}
            value={bountyCoins}
            onChange={(e) => setBountyCoins(e.target.value)}
            className="rounded-xl bg-white dark:bg-[#1D202B] tabular-nums"
          />

          {parsedBounty > 0 && (
            <p className="text-[11px] text-muted-foreground tabular-nums">
              {parsedBounty} koin akan disimpan sementara sampai kamu memilih Jawaban Terbaik.
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={closeCreateDiscussion}
            className="rounded-full px-4 font-bold"
          >
            Batal
          </Button>
          <Button
            type="submit"
            disabled={submitting}
            className="rounded-full bg-[#000000] px-5 font-display font-extrabold text-white hover:bg-[#8044FF] dark:bg-[#8044FF]"
          >
            {submitting ? 'Menerbitkan…' : 'Terbitkan Pertanyaan'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
