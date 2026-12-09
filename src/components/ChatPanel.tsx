import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Send,
  Hash,
  Reply,
  Trash2,
  X,
  ArrowUp,
  ArrowDown,
  Wifi,
  WifiOff,
  Plus,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { useGlobalChat } from '@/hooks/useGlobalChat';
import { getAvatarUrl, formatRelativeTime } from '@/lib/format';
import { getErrorMessage } from '@/lib/api';
import { Button, Input } from '@/components/ui/Primitives';
import type { ChatMessageItem } from '@/types/api';
import { cn } from '@/lib/cn';

const PRESET_ROOMS: { id: string; label: string; desc: string }[] = [
  { id: 'GLOBAL', label: 'GLOBAL', desc: 'Obrolan umum pelajar BelajarKita' },
  { id: 'UTBK-SNBT', label: 'UTBK-SNBT', desc: 'Diskusi strategi & soal UTBK-SNBT' },
  {
    id: 'MATEMATIKA-SAINS',
    label: 'MATEMATIKA-SAINS',
    desc: 'Bahas Matematika, Fisika, Kimia & Biologi',
  },
  {
    id: 'OSN-OLIMPIADE',
    label: 'OSN-OLIMPIADE',
    desc: 'Latihan soal OSN & kompetitif',
  },
];

export function ChatPanel({
  room,
  onRoomChange,
  compact = false,
}: {
  room: string;
  onRoomChange: (room: string) => void;
  compact?: boolean;
}) {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const toast = useToast();
  const {
    messages,
    hasMore,
    loadingHistory,
    connected,
    typingUsers,
    socketError,
    sendMessage,
    emitTyping,
    loadOlder,
    deleteMessage,
  } = useGlobalChat(room, isAuthenticated);

  const [draft, setDraft] = useState('');
  const [customRoom, setCustomRoom] = useState('');
  const [replyTo, setReplyTo] = useState<ChatMessageItem | null>(null);
  const [sending, setSending] = useState(false);
  const [unreadBelow, setUnreadBelow] = useState(0);

  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const typingTimerRef = useRef<number | null>(null);
  const isInitialLoadRef = useRef(true);
  const pendingPrependHeightRef = useRef<number | null>(null);
  const pendingForceBottomRef = useRef(false);
  const isNearBottomRef = useRef(true);
  const prevLastMsgIdRef = useRef<number | null>(null);

  // Reset scroll tracking whenever active room changes
  useEffect(() => {
    isInitialLoadRef.current = true;
    pendingPrependHeightRef.current = null;
    pendingForceBottomRef.current = false;
    isNearBottomRef.current = true;
    prevLastMsgIdRef.current = null;
    setUnreadBelow(0);
    setReplyTo(null);
  }, [room]);

  const scrollContainerToBottom = (instant = true) => {
    const el = messagesContainerRef.current;
    if (!el) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (instant || prefersReduced) {
      el.scrollTop = el.scrollHeight;
    } else {
      el.scrollTo({
        top: el.scrollHeight,
        behavior: 'smooth',
      });
    }
    isNearBottomRef.current = true;
    setUnreadBelow(0);
  };

  // Isolate all scrolling inside messagesContainerRef without ever shifting outer page/header
  useLayoutEffect(() => {
    const el = messagesContainerRef.current;
    if (!el || messages.length === 0) return;

    const currentLastId = messages[messages.length - 1]?.id ?? null;

    if (pendingPrependHeightRef.current !== null) {
      const prevHeight = pendingPrependHeightRef.current;
      const heightDelta = el.scrollHeight - prevHeight;
      el.scrollTop = Math.max(0, el.scrollTop + heightDelta);
      pendingPrependHeightRef.current = null;
      prevLastMsgIdRef.current = currentLastId;
      return;
    }

    if (isInitialLoadRef.current) {
      el.scrollTop = el.scrollHeight;
      isInitialLoadRef.current = false;
      isNearBottomRef.current = true;
      prevLastMsgIdRef.current = currentLastId;
      setUnreadBelow(0);
      return;
    }

    const hasNewTailMessage =
      currentLastId !== null && currentLastId !== prevLastMsgIdRef.current;
    prevLastMsgIdRef.current = currentLastId;

    if (!hasNewTailMessage) return;

    if (pendingForceBottomRef.current) {
      pendingForceBottomRef.current = false;
      scrollContainerToBottom(true);
    } else if (isNearBottomRef.current) {
      scrollContainerToBottom(false);
    } else {
      setUnreadBelow((prev) => prev + 1);
    }
  }, [messages]);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) {
        window.clearTimeout(typingTimerRef.current);
      }
    };
  }, []);

  const handleContainerScroll = () => {
    const el = messagesContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const near = distanceFromBottom < 120;
    isNearBottomRef.current = near;
    if (near && unreadBelow > 0) {
      setUnreadBelow(0);
    }
  };

  const handleLoadOlder = async () => {
    const el = messagesContainerRef.current;
    if (el) {
      pendingPrependHeightRef.current = el.scrollHeight;
    }
    await loadOlder();
  };

  const handleDraftChange = (val: string) => {
    setDraft(val);
    emitTyping(val.trim().length > 0);
    if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
    typingTimerRef.current = window.setTimeout(() => {
      emitTyping(false);
    }, 1800);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || sending) return;
    setSending(true);
    pendingForceBottomRef.current = true;
    try {
      await sendMessage(trimmed, replyTo?.id ?? null);
      setDraft('');
      setReplyTo(null);
      emitTyping(false);
    } catch (err) {
      pendingForceBottomRef.current = false;
      toast.error('Gagal mengirim pesan', getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  const handleDeleteMessage = async (id: number) => {
    try {
      await deleteMessage(id);
    } catch (err) {
      toast.error('Gagal menghapus pesan', getErrorMessage(err));
    }
  };

  const handleJoinCustomRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customRoom.trim().slice(0, 191);
    if (!cleaned) return;
    onRoomChange(cleaned);
    setCustomRoom('');
  };

  const isPresetRoom = PRESET_ROOMS.some((r) => r.id === room);
  const activeRoomMeta = PRESET_ROOMS.find((r) => r.id === room);

  return (
    <div
      className={cn(
        'flex min-h-0 overflow-hidden bg-card',
        compact
          ? 'h-full flex-1 flex-col border-0 rounded-none'
          : 'h-[calc(100dvh-16.5rem)] min-h-[400px] max-h-[660px] lg:h-[calc(100dvh-12.5rem)] flex-col md:flex-row rounded-[24px] border-2 border-[#000000]/12 dark:border-border shadow-[0_12px_32px_rgba(0,0,0,0.05)]',
      )}
    >
      {/* Desktop Room Sidebar (non-compact workspace mode) */}
      {!compact && (
        <aside
          aria-label="Daftar ruang obrolan"
          className="hidden w-64 shrink-0 flex-col justify-between border-r border-[#000000]/10 dark:border-border bg-[#F4F5FA] dark:bg-[#14161F] md:flex"
        >
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#000000]/8 dark:border-border px-4">
              <span className="font-display text-[13px] font-extrabold tracking-tight text-foreground">
                Ruang Obrolan
              </span>
              <span className="rounded-full bg-[#A0FF83] px-2.5 py-0.5 text-[11px] font-extrabold text-[#000000] tabular-nums">
                {PRESET_ROOMS.length + (isPresetRoom ? 0 : 1)}
              </span>
            </div>

            <nav className="flex-1 space-y-1.5 overflow-y-auto overscroll-contain p-3">
              {PRESET_ROOMS.map((r) => {
                const active = room === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => onRoomChange(r.id)}
                    className={cn(
                      'flex w-full items-start gap-2.5 rounded-2xl px-3 py-2.5 text-left transition-colors duration-150 ease-[var(--ease-ui)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
                      active
                        ? 'bg-[#000000] text-white dark:bg-[#A0FF83] dark:text-[#000000]'
                        : 'text-foreground/80 hover:bg-white dark:hover:bg-[#1D202B] hover:text-foreground',
                    )}
                  >
                    <Hash
                      className={cn(
                        'mt-0.5 h-4 w-4 shrink-0',
                        active
                          ? 'text-[#A0FF83] dark:text-[#000000]'
                          : 'text-[#8044FF] dark:text-[#A0FF83]',
                      )}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="truncate font-display text-[12px] font-extrabold leading-tight">
                        {r.label}
                      </div>
                      <div
                        className={cn(
                          'mt-0.5 truncate text-[11px]',
                          active
                            ? 'text-white/75 dark:text-[#000000]/75'
                            : 'text-muted-foreground',
                        )}
                      >
                        {r.desc}
                      </div>
                    </div>
                  </button>
                );
              })}

              {!isPresetRoom && (
                <div className="flex w-full items-center gap-2 rounded-2xl bg-[#000000] px-3 py-2.5 text-white dark:bg-[#A0FF83] dark:text-[#000000]">
                  <Hash className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate font-display text-[12px] font-extrabold">
                    {room}
                  </span>
                </div>
              )}
            </nav>
          </div>

          <form
            onSubmit={handleJoinCustomRoom}
            className="border-t border-[#000000]/8 dark:border-border p-3 space-y-1.5"
          >
            <label
              htmlFor="chat-custom-room-desktop"
              className="block text-[11px] font-bold text-foreground/75"
            >
              Gabung Room Khusus
            </label>
            <div className="flex gap-1.5">
              <Input
                id="chat-custom-room-desktop"
                name="customRoom"
                value={customRoom}
                onChange={(e) => setCustomRoom(e.target.value)}
                placeholder="mis. simak-ui…"
                autoComplete="off"
                spellCheck={false}
                maxLength={191}
                className="h-9 rounded-full bg-white dark:bg-[#1D202B] px-3 text-[12px]"
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                aria-label="Gabung room khusus"
                className="h-9 w-9 shrink-0 rounded-full bg-[#000000] text-white hover:bg-[#8044FF] dark:bg-[#8044FF] p-0"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </form>
        </aside>
      )}

      {/* Right Main Chat Room Column */}
      <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
        {/* Room Header / Mobile & Compact Room Bar */}
        <div
          className={cn(
            'shrink-0 border-b border-[#000000]/10 dark:border-border bg-white dark:bg-[#151720] px-3.5 sm:px-4',
            compact ? 'py-2.5 space-y-2' : 'py-2.5 md:py-0',
          )}
        >
          {/* Desktop active room bar */}
          {!compact && (
            <div className="hidden h-14 items-center justify-between gap-3 md:flex">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#ED9AFF]/45 text-[#000000] dark:bg-[#8044FF]/30 dark:text-[#ED9AFF]">
                  <Hash className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="truncate font-display text-[14px] font-extrabold text-foreground">
                    {room}
                  </div>
                  {activeRoomMeta && (
                    <div className="truncate text-[11px] text-muted-foreground">
                      {activeRoomMeta.desc}
                    </div>
                  )}
                </div>
              </div>

              <span
                className={cn(
                  'inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold',
                  connected
                    ? 'bg-[#A0FF83] text-[#000000]'
                    : 'bg-[#F4F5FA] dark:bg-[#1D202B] text-muted-foreground',
                )}
              >
                {connected ? (
                  <>
                    <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
                    Live
                  </>
                ) : (
                  <>
                    <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                    Offline
                  </>
                )}
              </span>
            </div>
          )}

          {/* Compact / Mobile room selector */}
          <div className={cn(!compact && 'md:hidden space-y-2')}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                {PRESET_ROOMS.map((r) => {
                  const active = room === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => onRoomChange(r.id)}
                      className={cn(
                        'inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition-[color,background-color,border-color] duration-150 ease-[var(--ease-ui)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
                        active
                          ? 'bg-[#000000] text-white dark:bg-[#A0FF83] dark:text-[#000000]'
                          : 'bg-[#F4F5FA] text-foreground/80 hover:bg-[#E9D5FF]/50 dark:bg-[#1D202B] dark:text-foreground/80',
                      )}
                    >
                      <Hash className="h-3 w-3" aria-hidden="true" />
                      {r.label}
                    </button>
                  );
                })}
                {!isPresetRoom && (
                  <span className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-full bg-[#000000] px-3 py-1 text-[11px] font-bold text-white dark:bg-[#A0FF83] dark:text-[#000000]">
                    <Hash className="h-3 w-3" aria-hidden="true" />
                    {room}
                  </span>
                )}
              </div>

              <span
                className={cn(
                  'inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold',
                  connected
                    ? 'bg-[#A0FF83] text-[#000000]'
                    : 'bg-[#F4F5FA] dark:bg-[#1D202B] text-muted-foreground',
                )}
              >
                {connected ? (
                  <>
                    <Wifi className="h-3 w-3" aria-hidden="true" />
                    Live
                  </>
                ) : (
                  <>
                    <WifiOff className="h-3 w-3" aria-hidden="true" />
                    Offline
                  </>
                )}
              </span>
            </div>

            <form onSubmit={handleJoinCustomRoom} className="flex gap-1.5">
              <label htmlFor="chat-custom-room" className="sr-only">
                Nama room khusus
              </label>
              <Input
                id="chat-custom-room"
                name="customRoom"
                value={customRoom}
                onChange={(e) => setCustomRoom(e.target.value)}
                placeholder="Room khusus (mis. simak-ui, osn-fisika)…"
                autoComplete="off"
                spellCheck={false}
                maxLength={191}
                className="h-9 rounded-full bg-[#F4F5FA] dark:bg-[#1D202B] px-3.5 text-[12px]"
              />
              <Button
                type="submit"
                variant="outline"
                size="sm"
                className="h-9 shrink-0 rounded-full px-3.5 font-bold"
              >
                Gabung
              </Button>
            </form>
          </div>
        </div>

        {socketError && (
          <div
            role="alert"
            className="shrink-0 border-b border-destructive/20 bg-destructive/10 px-4 py-2 text-[12px] font-medium text-destructive"
          >
            {socketError}
          </div>
        )}

        {/* Message Stream (Isolated Scroll Container) */}
        <div
          ref={messagesContainerRef}
          onScroll={handleContainerScroll}
          className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain touch-pan-y bg-white dark:bg-[#11131A] px-3.5 py-4 sm:px-5"
        >
          {hasMore && (
            <div className="text-center pb-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={loadingHistory}
                onClick={() => void handleLoadOlder()}
                className="rounded-full bg-[#F4F5FA] dark:bg-[#1D202B] px-4 font-bold"
              >
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                {loadingHistory ? 'Memuat…' : 'Muat pesan lebih lama'}
              </Button>
            </div>
          )}

          {loadingHistory && messages.length === 0 ? (
            <div className="py-14 text-center text-[13px] font-medium text-muted-foreground">
              Memuat riwayat percakapan…
            </div>
          ) : messages.length === 0 ? (
            <div className="mx-auto my-10 max-w-xs rounded-[22px] bg-[#F4F5FA] dark:bg-[#181A24] p-5 text-center">
              <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-[#A0FF83] font-display text-[15px] font-extrabold text-[#000000]">
                #
              </div>
              <p className="font-display text-[14px] font-extrabold text-foreground">
                Ruang #{room} siap dipakai
              </p>
              <p className="mt-1 text-[12px] text-muted-foreground">
                Belum ada obrolan di ruang ini. Sapa teman belajarmu sekarang!
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMine = user?.id === msg.senderId;
              const canDelete = isMine || isAdmin;
              const senderName =
                msg.sender.profile?.fullName || msg.sender.username;

              return (
                <div
                  key={msg.id}
                  className={cn(
                    'group flex min-w-0 items-start gap-2.5',
                    isMine && 'flex-row-reverse',
                  )}
                >
                  <Link
                    to={`/u/${msg.sender.uuid}`}
                    className="mt-0.5 shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <img
                      src={getAvatarUrl(msg.sender.profile?.avatarUrl, senderName)}
                      alt={senderName}
                      width={32}
                      height={32}
                      className="h-8 w-8 rounded-full border border-[#000000]/12 dark:border-white/15 bg-[#E9D5FF] object-cover"
                    />
                  </Link>

                  <div
                    className={cn(
                      'flex min-w-0 max-w-[82%] sm:max-w-[76%] flex-col',
                      isMine ? 'items-end' : 'items-start',
                    )}
                  >
                    <div className="mb-1 flex flex-wrap items-center gap-1.5 px-1">
                      <Link
                        to={`/u/${msg.sender.uuid}`}
                        className="rounded text-[11px] font-bold text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {senderName}
                      </Link>
                      {msg.sender.role === 'ADMIN' && (
                        <span className="rounded-full bg-[#ED9AFF] px-2 py-0.5 text-[10px] font-extrabold text-[#000000]">
                          Mentor
                        </span>
                      )}
                      <span className="text-[10px] text-muted-foreground tabular-nums">
                        {formatRelativeTime(msg.createdAt)}
                      </span>
                    </div>

                    <div
                      className={cn(
                        'max-w-full rounded-[20px] px-3.5 py-2.5 text-[13px] leading-relaxed',
                        isMine
                          ? 'bg-[#8044FF] text-white rounded-tr-[6px]'
                          : 'border border-[#000000]/8 dark:border-white/10 bg-[#F4F5FA] dark:bg-[#1D202B] text-foreground rounded-tl-[6px]',
                      )}
                    >
                      {msg.replyTo && (
                        <div
                          className={cn(
                            'mb-1.5 rounded-xl border-l-2 px-2.5 py-1.5 text-[11px]',
                            isMine
                              ? 'border-[#A0FF83] bg-black/20 text-white/95'
                              : 'border-[#8044FF] bg-white/80 dark:bg-black/25 text-muted-foreground',
                          )}
                        >
                          <div className="font-bold">
                            {msg.replyTo.sender.profile?.fullName ||
                              msg.replyTo.sender.username}
                          </div>
                          <div className="line-clamp-1 [overflow-wrap:anywhere]">
                            {msg.replyTo.message}
                          </div>
                        </div>
                      )}
                      <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
                        {msg.message}
                      </p>
                    </div>

                    <div className="mt-1 flex items-center gap-2 px-1 opacity-80 transition-opacity duration-150 ease-[var(--ease-ui)] sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                      <button
                        type="button"
                        onClick={() => setReplyTo(msg)}
                        aria-label={`Balas pesan dari ${senderName}`}
                        className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold text-muted-foreground hover:bg-[#F4F5FA] dark:hover:bg-[#1D202B] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                      >
                        <Reply className="h-3 w-3" aria-hidden="true" />
                        Balas
                      </button>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteMessage(msg.id)}
                          aria-label={`Hapus pesan dari ${senderName}`}
                          className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold text-destructive hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          Hapus
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Floating "New messages below" button when scrolled up */}
        {unreadBelow > 0 && (
          <div className="pointer-events-none absolute bottom-20 left-0 right-0 flex justify-center px-4">
            <button
              type="button"
              onClick={() => scrollContainerToBottom(false)}
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-[#000000] px-3.5 py-1.5 text-[12px] font-extrabold text-[#A0FF83] shadow-md transition-transform duration-150 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            >
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              {unreadBelow} pesan baru
            </button>
          </div>
        )}

        {/* Typing + Composer */}
        <div className="shrink-0 space-y-2 border-t border-[#000000]/10 dark:border-border bg-white dark:bg-[#151720] p-3 sm:px-4">
          {typingUsers.length > 0 && (
            <div className="px-1 text-[11px] font-semibold text-[#8044FF] dark:text-[#A0FF83]">
              {typingUsers.join(', ')} sedang mengetik…
            </div>
          )}

          {replyTo && (
            <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#8044FF]/25 bg-[#F4F5FA] dark:bg-[#1D202B] px-3.5 py-2 text-[11px]">
              <div className="min-w-0">
                <span className="font-bold text-[#8044FF] dark:text-[#ED9AFF]">
                  Membalas{' '}
                  {replyTo.sender.profile?.fullName || replyTo.sender.username}:
                </span>{' '}
                <span className="truncate text-muted-foreground">
                  {replyTo.message}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setReplyTo(null)}
                aria-label="Batal balas pesan"
                className="shrink-0 rounded-full p-1 text-muted-foreground transition-colors duration-150 hover:bg-white dark:hover:bg-black/30 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          <form onSubmit={handleSend} className="flex items-center gap-2">
            <label htmlFor="chat-message-input" className="sr-only">
              Pesan chat
            </label>
            <Input
              id="chat-message-input"
              name="message"
              value={draft}
              onChange={(e) => handleDraftChange(e.target.value)}
              placeholder={`Tulis pesan ke #${room}…`}
              disabled={!connected}
              className="h-11 rounded-full bg-[#F4F5FA] dark:bg-[#1D202B] border-transparent focus-visible:border-[#8044FF] px-4 text-[13px]"
            />
            <Button
              type="submit"
              variant="primary"
              aria-label="Kirim pesan"
              disabled={!connected || !draft.trim() || sending}
              className="h-11 shrink-0 rounded-full bg-[#000000] px-4 font-display text-[13px] font-extrabold text-white hover:bg-[#8044FF] dark:bg-[#8044FF] dark:hover:bg-[#6D35EB]"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              Kirim
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
