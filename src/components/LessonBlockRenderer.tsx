import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpenCheck,
  Check,
  Copy,
  Info,
  Lightbulb,
} from 'lucide-react';
import { courseService } from '@/services/course.service';
import type { LessonContentBlock, UserLessonProgress } from '@/types/api';
import { cn } from '@/lib/cn';

function formatCalloutTitle(caption: string): string {
  const trimmed = caption.trim();
  const upper = trimmed.toUpperCase();
  if (upper === 'TIP') return 'Tips Strategi Ujian';
  if (upper === 'INFO') return 'Catatan Penting';
  if (upper === 'WARNING' || upper === 'PERINGATAN') return 'Waspada Jebakan Soal';
  return trimmed;
}

function toYouTubeEmbedUrl(rawUrl: string): string | null {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.hostname.includes('youtube.com')) {
      if (parsed.pathname.startsWith('/embed/')) {
        return rawUrl;
      }
      const videoId = parsed.searchParams.get('v');
      return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
    }
    if (parsed.hostname === 'youtu.be' && parsed.pathname.length > 1) {
      return `https://www.youtube.com/embed${parsed.pathname}`;
    }
  } catch {
    return null;
  }
  return null;
}

export function LessonBlockRenderer({
  lessonId,
  blocks,
  initialSecond = 0,
  canTrackProgress = true,
  onProgressUpdated,
}: {
  lessonId: number;
  blocks: LessonContentBlock[];
  initialSecond?: number;
  canTrackProgress?: boolean;
  onProgressUpdated?: (progress: UserLessonProgress) => void;
}) {
  const lastSentRef = useRef<number>(initialSecond);
  const seekedLessonRef = useRef<number | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  useEffect(() => {
    lastSentRef.current = initialSecond;
  }, [lessonId, initialSecond]);

  const reportVideoTime = async (currentTime: number) => {
    if (!canTrackProgress) return;
    const sec = Math.max(0, Math.floor(currentTime));
    if (Math.abs(sec - lastSentRef.current) < 5) return;
    lastSentRef.current = sec;
    try {
      const updated = await courseService.trackProgress(lessonId, {
        lastWatchedSecond: sec,
      });
      onProgressUpdated?.(updated);
    } catch {
      // Background video progress telemetry is non-blocking
    }
  };

  const handleCopyCode = async (blockId: number, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(blockId);
      window.setTimeout(
        () => setCopiedId((prev) => (prev === blockId ? null : prev)),
        1800,
      );
    } catch {
      // Clipboard API unavailable
    }
  };

  if (blocks.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-muted/50 p-8 text-center text-sm text-muted-foreground">
        Materi ini belum memiliki blok catatan pelajaran. Pilih bab lain pada daftar modul di samping.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-border pb-3 text-xs font-medium text-muted-foreground">
        <span>Lembar Catatan Materi</span>
        <span className="rounded-full bg-muted px-2.5 py-0.5 text-foreground tabular-nums">
          {blocks.length} bagian
        </span>
      </div>

      {blocks.map((block, index) => {
        switch (block.blockType) {
          case 'TEXT': {
            const isWorkedExample = Boolean(
              block.caption &&
                (block.caption.toLowerCase().includes('contoh soal') ||
                  block.caption.toLowerCase().includes('latihan')),
            );

            if (isWorkedExample) {
              return (
                <section
                  key={block.id}
                  className="rounded-2xl border-2 border-[#000000] bg-[#F4F5FA] p-5 dark:border-border dark:bg-[#171922]"
                >
                  <div className="mb-3 flex items-center gap-2">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#A0FF83] text-[#000000]">
                      <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <h4 className="font-display text-[15px] font-bold text-foreground">
                      {block.caption}
                    </h4>
                  </div>
                  <div className="whitespace-pre-wrap text-[14.5px] leading-[1.78] text-foreground/95">
                    {block.textContent}
                  </div>
                </section>
              );
            }

            return (
              <section key={block.id} className="space-y-2.5">
                {block.caption && (
                  <h4 className="font-display text-[17px] font-bold tracking-tight text-foreground">
                    {block.caption}
                  </h4>
                )}
                <div className="whitespace-pre-wrap text-[15px] leading-[1.8] text-foreground/90">
                  {block.textContent}
                </div>
              </section>
            );
          }

          case 'IMAGE':
            return (
              <figure
                key={block.id}
                className="overflow-hidden rounded-2xl border border-border bg-muted/40"
              >
                <img
                  src={block.mediaUrl ?? ''}
                  alt={block.caption ?? 'Diagram konsep materi'}
                  width={800}
                  height={420}
                  loading="lazy"
                  className="h-auto max-h-[460px] w-full bg-card object-contain p-1"
                />
                {block.caption && (
                  <figcaption className="flex items-center justify-between gap-2 border-t border-border bg-card px-4 py-2.5 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground/85">
                      {block.caption}
                    </span>
                    <span className="shrink-0 tabular-nums">
                      Bagian {index + 1}/{blocks.length}
                    </span>
                  </figcaption>
                )}
              </figure>
            );

          case 'VIDEO': {
            const rawMediaUrl = block.mediaUrl ?? '';
            const youtubeEmbedUrl = toYouTubeEmbedUrl(rawMediaUrl);

            return (
              <div
                key={block.id}
                className="overflow-hidden rounded-2xl border border-border bg-[#111216]"
              >
                {youtubeEmbedUrl ? (
                  <div className="aspect-video w-full bg-[#111216]">
                    <iframe
                      src={youtubeEmbedUrl}
                      title={block.caption ?? 'Video penjelasan materi'}
                      width={800}
                      height={450}
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  </div>
                ) : (
                  <video
                    controls
                    preload="metadata"
                    src={rawMediaUrl}
                    className="max-h-[460px] w-full"
                    onLoadedMetadata={(e) => {
                      if (
                        initialSecond > 0 &&
                        seekedLessonRef.current !== lessonId
                      ) {
                        seekedLessonRef.current = lessonId;
                        e.currentTarget.currentTime = initialSecond;
                      }
                    }}
                    onTimeUpdate={(e) =>
                      void reportVideoTime(e.currentTarget.currentTime)
                    }
                  />
                )}
                {block.caption && (
                  <div className="flex items-center justify-between gap-2 border-t border-border bg-card px-4 py-2.5 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground/85">
                      {block.caption}
                    </span>
                    <span className="shrink-0 tabular-nums">
                      Video • {index + 1}/{blocks.length}
                    </span>
                  </div>
                )}
              </div>
            );
          }

          case 'CODE':
            return (
              <div
                key={block.id}
                className="overflow-hidden rounded-2xl border border-[#252836] bg-[#111216] text-slate-100"
              >
                <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5 text-xs text-slate-300">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="rounded bg-[#A0FF83] px-1.5 py-0.5 text-[10px] font-extrabold text-[#000000] tabular-nums">
                      #{index + 1}
                    </span>
                    <span className="truncate font-semibold text-white">
                      {block.caption || 'Ringkasan Rumus & Kode'}
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label="Salin catatan rumus atau kode"
                    onClick={() =>
                      void handleCopyCode(block.id, block.textContent ?? '')
                    }
                    className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors duration-150 ease-[var(--ease-ui)] hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {copiedId === block.id ? (
                      <>
                        <Check
                          className="h-3.5 w-3.5 text-[#5CF281]"
                          aria-hidden="true"
                        />
                        Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        Salin
                      </>
                    )}
                  </button>
                </div>
                <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed">
                  <code>{block.textContent}</code>
                </pre>
              </div>
            );

          case 'CALLOUT': {
            const label = (block.caption ?? 'Info').toUpperCase();
            const isWarning =
              label.includes('WARN') ||
              label.includes('PERINGATAN') ||
              label.includes('JEBAKAN');
            const isTip = label.includes('TIP') || label.includes('RUMUS');

            return (
              <aside
                key={block.id}
                className={cn(
                  'flex items-start gap-3.5 rounded-2xl border p-4',
                  isWarning
                    ? 'border-amber-500/40 bg-[#FDE68A]/35 dark:bg-amber-500/12'
                    : isTip
                      ? 'border-[#111216]/20 bg-[#5CF281]/25 dark:border-[#5CF281]/30 dark:bg-[#5CF281]/12'
                      : 'border-primary/30 bg-[#E9D5FF]/45 dark:bg-primary/15',
                )}
              >
                <div className="mt-0.5 shrink-0">
                  {isWarning ? (
                    <AlertTriangle
                      className="h-4 w-4 text-amber-800 dark:text-amber-300"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  ) : isTip ? (
                    <Lightbulb
                      className="h-4 w-4 text-[#111216] dark:text-[#5CF281]"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  ) : (
                    <Info
                      className="h-4 w-4 text-primary"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  {block.caption && (
                    <div className="mb-1 font-display text-[13.5px] font-bold text-foreground">
                      {formatCalloutTitle(block.caption)}
                    </div>
                  )}
                  <p className="whitespace-pre-wrap text-[13.5px] leading-relaxed text-foreground/90">
                    {block.textContent}
                  </p>
                </div>
              </aside>
            );
          }
        }
      })}
    </div>
  );
}
