import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Coins,
  Eye,
  LogIn,
  Reply,
  ThumbsUp,
  Trash2,
  BookOpen,
  FileQuestion,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { discussionService } from '@/services/community.service';
import { getErrorMessage } from '@/lib/api';
import { MOCK_DISCUSSION_DETAILS } from '@/lib/mockFallback';
import { formatRelativeTime, getAvatarUrl } from '@/lib/format';
import type { DiscussionCategory, DiscussionReplyNode } from '@/types/api';
import { AppShell } from '@/components/AppShell';
import { SubjectScribbleBadge } from '@/components/NotebookDoodles';
import {
  Button,
  EmptyState,
  QueryErrorState,
  Textarea,
} from '@/components/ui/Primitives';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';

const CATEGORY_LABELS: Record<DiscussionCategory, string> = {
  GENERAL: 'Diskusi Umum',
  COURSE_LESSON: 'Bab Materi',
  TRYOUT_QUESTION: 'Soal Tryout',
};

function ReplyNode({
  node,
  currentUserId,
  isAuthenticated,
  isSampleMode,
  canSelectBestAnswer,
  onRequireAuth,
  onReply,
  onVote,
  onSelectBestAnswer,
  depth = 0,
}: {
  node: DiscussionReplyNode;
  currentUserId?: number;
  isAuthenticated: boolean;
  isSampleMode: boolean;
  canSelectBestAnswer: boolean;
  onRequireAuth: () => void;
  onReply: (parentReplyId: number, content: string) => Promise<void>;
  onVote: (replyId: number) => void;
  onSelectBestAnswer: (replyId: number) => void;
  depth?: number;
}) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);

  const authorName = node.author.profile?.fullName || node.author.username;
  const isOwnReply = currentUserId === node.authorId;

  const submitChildReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }
    if (!replyText.trim()) return;
    setSending(true);
    try {
      await onReply(node.id, replyText.trim());
      setReplyText('');
      setReplyOpen(false);
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className={cn(
        'space-y-3',
        depth > 0 &&
          'ml-3 sm:ml-6 border-l-2 border-[#000000]/12 dark:border-white/15 pl-3 sm:pl-4',
      )}
    >
      <div
        className={cn(
          'rounded-[22px] p-4 sm:p-5 transition-colors duration-150',
          node.isBestAnswer
            ? 'border-2 border-[#000000] dark:border-[#A0FF83] bg-[#A0FF83]/22 dark:bg-[#A0FF83]/10'
            : 'border border-[#000000]/10 dark:border-border bg-card',
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/u/${node.author.uuid}`}
              className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <img
                src={getAvatarUrl(node.author.profile?.avatarUrl, authorName)}
                alt={authorName}
                width={32}
                height={32}
                className="h-8 w-8 rounded-full border border-[#000000]/12 dark:border-white/15 bg-[#E9D5FF] object-cover"
              />
            </Link>
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <Link
                  to={`/u/${node.author.uuid}`}
                  className="rounded text-[13px] font-extrabold text-foreground hover:text-[#8044FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {authorName}
                </Link>
                <span className="rounded-full bg-[#F4F5FA] dark:bg-[#232736] px-2 py-0.5 text-[10px] font-bold text-muted-foreground tabular-nums">
                  {node.author.profile?.reputationPoints ?? 0} rep
                </span>
                {node.isBestAnswer && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#A0FF83] px-3 py-0.5 text-[11px] font-extrabold text-[#000000]">
                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                    Jawaban Terbaik
                  </span>
                )}
              </div>
              <span className="text-[11px] text-muted-foreground tabular-nums">
                {formatRelativeTime(node.createdAt)}
              </span>
            </div>
          </div>
        </div>

        <p className="mt-3 text-[13.5px] leading-relaxed text-foreground whitespace-pre-wrap break-words">
          {node.content}
        </p>

        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isOwnReply || isSampleMode}
            onClick={() => {
              if (!isAuthenticated) {
                onRequireAuth();
                return;
              }
              onVote(node.id);
            }}
            title={
              isSampleMode
                ? 'Data contoh bersifat baca-saja'
                : isOwnReply
                  ? 'Tidak dapat vote balasan sendiri'
                  : 'Beri dukungan upvote'
            }
            aria-label={`Upvote balasan dari ${authorName} (${node.upvoteCount})`}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#000000]/12 dark:border-border bg-[#F4F5FA] dark:bg-[#1D202B] px-3.5 py-1 text-[12px] font-extrabold text-foreground hover:bg-[#000000] hover:text-white dark:hover:bg-[#A0FF83] dark:hover:text-[#000000] transition-colors duration-150 ease-[var(--ease-ui)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer tabular-nums"
          >
            <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
            {node.upvoteCount}
          </button>

          {!isSampleMode && (
            <button
              type="button"
              onClick={() => {
                if (!isAuthenticated) {
                  onRequireAuth();
                  return;
                }
                setReplyOpen((p) => !p);
              }}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3.5 py-1 text-[12px] font-bold text-muted-foreground hover:bg-[#F4F5FA] dark:hover:bg-[#1D202B] hover:text-foreground transition-colors duration-150 ease-[var(--ease-ui)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            >
              <Reply className="h-3.5 w-3.5" aria-hidden="true" />
              Balas
            </button>
          )}

          {canSelectBestAnswer && !isOwnReply && !node.isBestAnswer && (
            <button
              type="button"
              onClick={() => {
                if (!isAuthenticated) {
                  onRequireAuth();
                  return;
                }
                onSelectBestAnswer(node.id);
              }}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-[#A0FF83] px-3.5 py-1 text-[12px] font-extrabold text-[#000000] hover:opacity-90 transition-opacity duration-150 ease-[var(--ease-ui)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Pilih Jawaban Terbaik
            </button>
          )}
        </div>

        {replyOpen && (
          <form onSubmit={submitChildReply} className="mt-3.5 space-y-2.5">
            <label htmlFor={`reply-input-${node.id}`} className="sr-only">
              Balas {authorName}
            </label>
            <Textarea
              id={`reply-input-${node.id}`}
              name="childReplyContent"
              rows={2}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={`Tulis tanggapan untuk ${authorName}…`}
              className="rounded-2xl bg-[#F4F5FA] dark:bg-[#1D202B]"
              required
            />
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setReplyOpen(false)}
                className="rounded-full"
              >
                Batal
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={sending}
                className="rounded-full bg-[#000000] text-white hover:bg-[#8044FF]"
              >
                {sending ? 'Mengirim…' : 'Kirim Balasan'}
              </Button>
            </div>
          </form>
        )}
      </div>

      {node.childReplies.map((child) => (
        <ReplyNode
          key={child.id}
          node={child}
          currentUserId={currentUserId}
          isAuthenticated={isAuthenticated}
          isSampleMode={isSampleMode}
          canSelectBestAnswer={canSelectBestAnswer}
          onRequireAuth={onRequireAuth}
          onReply={onReply}
          onVote={onVote}
          onSelectBestAnswer={onSelectBestAnswer}
          depth={depth + 1}
        />
      ))}
    </div>
  );
}

export function DiscussionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const threadId = Number(id);
  const isValidThreadId = Number.isInteger(threadId) && threadId > 0;
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, refreshMe } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();

  const [newReply, setNewReply] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [useSampleData, setUseSampleData] = useState(false);

  const {
    data: threadData,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ['discussion', threadId],
    queryFn: () => discussionService.getById(threadId),
    enabled: isValidThreadId && !useSampleData,
  });

  const sampleThread =
    MOCK_DISCUSSION_DETAILS[threadId] ??
    Object.values(MOCK_DISCUSSION_DETAILS)[0];
  const thread = useSampleData ? sampleThread : threadData;

  const redirectToLogin = () => {
    navigate(`/login?redirect=/discussions/${threadId}`);
  };

  const handlePostReply = async (
    parentReplyId: number | null,
    content: string,
  ) => {
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }
    try {
      await discussionService.createReply(threadId, {
        content,
        parentReplyId,
      });
      toast.success('Jawaban berhasil dikirim');
      await queryClient.invalidateQueries({ queryKey: ['discussion', threadId] });
    } catch (err) {
      toast.error('Gagal mengirim jawaban', getErrorMessage(err));
    }
  };

  const handleRootSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }
    if (!newReply.trim()) return;
    setSubmittingReply(true);
    try {
      await handlePostReply(null, newReply.trim());
      setNewReply('');
    } finally {
      setSubmittingReply(false);
    }
  };

  const handleVote = async (replyId: number) => {
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }
    try {
      await discussionService.toggleVote(replyId);
      await queryClient.invalidateQueries({ queryKey: ['discussion', threadId] });
    } catch (err) {
      toast.error('Gagal memproses vote', getErrorMessage(err));
    }
  };

  const handleSelectBest = async (replyId: number) => {
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }
    try {
      const res = await discussionService.selectBestAnswer(threadId, replyId);
      toast.success(
        res.message,
        res.bountyCoinsAwarded > 0
          ? `${res.bountyCoinsAwarded} koin bounty & +${res.reputationAwarded} rep diberikan.`
          : `+${res.reputationAwarded} poin reputasi diberikan.`,
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['discussion', threadId] }),
        refreshMe(),
      ]);
    } catch (err) {
      toast.error('Gagal memilih jawaban terbaik', getErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }
    if (deleting) return;
    setDeleting(true);
    try {
      const res = await discussionService.remove(threadId);
      toast.success(
        res.message,
        res.unlockedBountyCoins > 0
          ? `${res.unlockedBountyCoins} koin bounty dikembalikan ke saldo.`
          : undefined,
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['discussions'] }),
        refreshMe(),
      ]);
      navigate('/community');
    } catch (err) {
      toast.error('Gagal menghapus diskusi', getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const isAuthor = Boolean(isAuthenticated && user?.id === thread?.authorId);
  const canDelete = Boolean(
    isAuthenticated && thread && !useSampleData && (isAuthor || isAdmin),
  );
  const canSelectBestAnswer = Boolean(
    isAuthenticated && thread && !useSampleData && isAuthor && !thread.isResolved,
  );

  return (
    <AppShell title={thread?.title ?? 'Detail Pertanyaan'}>
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-5 space-y-6">
        <Link
          to="/community"
          className="inline-flex min-h-[38px] items-center gap-2 rounded-full bg-[#F4F5FA] dark:bg-[#1D202B] px-4 py-1.5 text-[12px] font-bold text-foreground hover:bg-[#000000] hover:text-white dark:hover:bg-[#A0FF83] dark:hover:text-[#000000] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Kembali ke Forum Tanya Jawab
        </Link>

        {isLoading && !useSampleData ? (
          <div aria-label="Memuat utas diskusi…" className="space-y-4">
            <div
              aria-hidden="true"
              className="rounded-[26px] border-2 border-[#000000]/10 dark:border-border bg-card p-6 space-y-4"
            >
              <div className="flex gap-2">
                <div className="h-6 w-28 rounded-full bg-muted" />
                <div className="h-6 w-20 rounded-full bg-muted" />
              </div>
              <div className="h-7 w-3/4 rounded-lg bg-muted" />
              <div className="space-y-2">
                <div className="h-4 w-full rounded-lg bg-muted" />
                <div className="h-4 w-5/6 rounded-lg bg-muted" />
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-border">
                <div className="h-8 w-40 rounded-full bg-muted" />
                <div className="h-5 w-28 rounded-full bg-muted" />
              </div>
            </div>
          </div>
        ) : isError && !useSampleData ? (
          <QueryErrorState
            onRetry={() => void refetch()}
            onLoadPreview={() => setUseSampleData(true)}
            isRetrying={isFetching}
          />
        ) : !thread ? (
          <EmptyState
            title="Pertanyaan tidak ditemukan"
            description="Diskusi yang kamu cari tidak tersedia atau sudah dihapus oleh penulisnya."
            actionLabel="Kembali ke Forum"
            onAction={() => navigate('/community')}
          />
        ) : (
          <>
            {/* Primary Student Notebook Question Sheet */}
            <article className="rounded-[26px] border-2 border-[#000000]/15 dark:border-border bg-card p-5 sm:p-7 space-y-5 shadow-[0_12px_32px_rgba(0,0,0,0.04)] animate-fade-up">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full px-3.5 py-1 text-[11px] font-extrabold',
                      thread.category === 'TRYOUT_QUESTION'
                        ? 'bg-[#8044FF] text-white'
                        : thread.category === 'COURSE_LESSON'
                          ? 'bg-[#E9D5FF] text-[#000000]'
                          : 'bg-[#F4F5FA] dark:bg-[#232736] text-foreground',
                    )}
                  >
                    {thread.category === 'COURSE_LESSON' && (
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {thread.category === 'TRYOUT_QUESTION' && (
                      <FileQuestion className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {CATEGORY_LABELS[thread.category]}
                  </span>

                  {thread.isResolved ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#A0FF83] px-3.5 py-1 text-[11px] font-extrabold text-[#000000]">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Terjawab
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-[#F4F5FA] dark:bg-[#232736] px-3.5 py-1 text-[11px] font-bold text-muted-foreground">
                      Menunggu Jawaban Terbaik
                    </span>
                  )}

                  {thread.bountyCoins > 0 && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ED9AFF] px-3.5 py-1 text-[11px] font-extrabold text-[#000000] tabular-nums">
                      <Coins className="h-3.5 w-3.5" aria-hidden="true" />
                      Bounty +{thread.bountyCoins} Koin
                    </span>
                  )}
                </div>

                {canDelete && (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={deleting}
                    onClick={() => void handleDelete()}
                    className="rounded-full"
                  >
                    <Trash2
                      className="h-3.5 w-3.5 text-destructive"
                      aria-hidden="true"
                    />
                    {deleting ? 'Menghapus…' : 'Hapus Diskusi'}
                  </Button>
                )}
              </div>

              <h1 className="font-display text-[21px] sm:text-[26px] font-extrabold leading-tight tracking-tight text-foreground">
                {thread.title}
              </h1>

              <p className="text-[14.5px] leading-relaxed text-foreground/90 whitespace-pre-wrap break-words">
                {thread.content}
              </p>

              {/* Linked Tryout Question or Lesson */}
              {thread.tryoutQuestion && (
                <div className="flex items-start gap-3.5 rounded-2xl border border-[#8044FF]/25 bg-[#F4F5FA] dark:bg-[#191C26] p-4 text-[13px]">
                  <SubjectScribbleBadge category="UTBK" seed={thread.tryoutQuestion.id} />
                  <div className="min-w-0 flex-1">
                    <div className="font-display text-[12px] font-extrabold text-[#8044FF] dark:text-[#ED9AFF] mb-1 tabular-nums">
                      Terkait Butir Soal Tryout #{thread.tryoutQuestion.id}
                    </div>
                    <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                      {thread.tryoutQuestion.questionText}
                    </p>
                    {thread.tryoutQuestion.imageUrl && (
                      <img
                        src={thread.tryoutQuestion.imageUrl}
                        alt={`Diagram soal tryout #${thread.tryoutQuestion.id}`}
                        width={480}
                        height={270}
                        className="mt-3 max-h-60 w-auto rounded-xl border border-[#000000]/10 bg-white p-2 object-contain"
                      />
                    )}
                  </div>
                </div>
              )}

              {thread.lesson && (
                <div className="flex items-center gap-3.5 rounded-2xl border border-[#000000]/10 dark:border-border bg-[#F4F5FA] dark:bg-[#191C26] p-4 text-[13px]">
                  <SubjectScribbleBadge category="Matematika" seed={thread.lesson.id} />
                  <div className="min-w-0">
                    <div className="font-display text-[12px] font-extrabold text-[#8044FF] dark:text-[#A0FF83] tabular-nums">
                      Terkait Bab Materi #{thread.lesson.id}
                    </div>
                    <p className="truncate font-bold text-foreground tabular-nums">
                      {thread.lesson.title} ({thread.lesson.estimatedReadMinutes} menit baca)
                    </p>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#000000]/10 dark:border-border pt-4 text-[12px] text-muted-foreground">
                <Link
                  to={`/u/${thread.author.uuid}`}
                  className="inline-flex items-center gap-2.5 rounded-full pr-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <img
                    src={getAvatarUrl(
                      thread.author.profile?.avatarUrl,
                      thread.author.profile?.fullName || thread.author.username,
                    )}
                    alt={thread.author.username}
                    width={36}
                    height={36}
                    className="h-9 w-9 rounded-full border border-[#000000]/12 dark:border-white/15 bg-[#E9D5FF] object-cover"
                  />
                  <div>
                    <div className="font-extrabold text-foreground">
                      {thread.author.profile?.fullName || thread.author.username}
                    </div>
                    <div className="text-[11px] tabular-nums">
                      {thread.author.profile?.reputationPoints ?? 0} poin reputasi
                    </div>
                  </div>
                </Link>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F5FA] dark:bg-[#1D202B] px-3 py-1 font-semibold tabular-nums">
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  {thread.viewCount} dilihat · {formatRelativeTime(thread.createdAt)}
                </span>
              </div>
            </article>

            {/* Root Reply Composer */}
            {isAuthenticated ? (
              <form
                onSubmit={handleRootSubmit}
                className="rounded-[24px] border-2 border-[#000000]/10 dark:border-border bg-[#F4F5FA] dark:bg-[#161822] p-5 space-y-3"
              >
                <label
                  htmlFor="discussion-root-reply"
                  className="block font-display text-[15px] font-extrabold text-foreground"
                >
                  Bantu Jawab Pertanyaan Ini
                </label>
                <Textarea
                  id="discussion-root-reply"
                  name="replyContent"
                  rows={3}
                  value={newReply}
                  onChange={(e) => setNewReply(e.target.value)}
                  placeholder="Tuliskan konsep dasar, langkah penurunan rumus, atau cara cepatnya…"
                  className="rounded-2xl bg-white dark:bg-[#1D202B]"
                  required
                />
                <div className="flex justify-end">
                  <Button
                    type="submit"
                    disabled={submittingReply || useSampleData}
                    className="h-10 rounded-full bg-[#000000] px-5 font-display font-extrabold text-white hover:bg-[#8044FF] dark:bg-[#8044FF]"
                  >
                    {submittingReply ? 'Mengirim…' : 'Kirim Jawaban'}
                  </Button>
                </div>
              </form>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[24px] border-2 border-[#000000]/10 dark:border-border bg-[#F4F5FA] dark:bg-[#161822] p-5">
                <div className="flex items-center gap-3">
                  <div
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#A0FF83] text-[#000000]"
                  >
                    <LogIn className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-display text-[14px] font-extrabold text-foreground">
                      Masuk untuk ikut menjawab atau memberi upvote
                    </p>
                    <p className="text-[12px] text-muted-foreground">
                      Jawaban yang dipilih sebagai Jawaban Terbaik otomatis menerima bounty koin &amp; poin reputasi.
                    </p>
                  </div>
                </div>
                <Link
                  to={`/login?redirect=/discussions/${threadId}`}
                  className={cn(
                    buttonVariants({ variant: 'default', size: 'sm' }),
                    'h-10 shrink-0 rounded-full bg-[#000000] px-5 font-display text-[12px] font-extrabold text-white hover:bg-[#8044FF]',
                  )}
                >
                  Masuk ke Akun
                </Link>
              </div>
            )}

            {/* Nested Replies Tree */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-[17px] font-extrabold text-foreground tabular-nums">
                  Pembahasan &amp; Balasan ({thread.replies.length})
                </h2>
                {canSelectBestAnswer && thread.replies.length > 0 && (
                  <span className="rounded-full bg-[#A0FF83]/45 px-3 py-1 text-[11px] font-bold text-foreground">
                    Pilih 1 Jawaban Terbaik untuk melepas bounty
                  </span>
                )}
              </div>

              {thread.replies.length === 0 ? (
                <EmptyState
                  title="Belum ada pembahasan"
                  description="Jadilah pelajar pertama yang menuliskan langkah penyelesaian untuk soal ini."
                />
              ) : (
                <div className="space-y-3">
                  {thread.replies.map((node) => (
                    <ReplyNode
                      key={node.id}
                      node={node}
                      currentUserId={user?.id}
                      isAuthenticated={isAuthenticated}
                      isSampleMode={useSampleData}
                      canSelectBestAnswer={canSelectBestAnswer}
                      onRequireAuth={redirectToLogin}
                      onReply={handlePostReply}
                      onVote={handleVote}
                      onSelectBestAnswer={handleSelectBest}
                    />
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
