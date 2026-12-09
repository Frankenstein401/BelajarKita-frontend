import type { CreateDiscussionDto, DiscussionCategory } from '@/types/api';

export function formatIdr(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCoinBalance(balance: string | number | null | undefined): string {
  const num = Number(balance ?? 0);
  if (Number.isNaN(num)) return '0';
  return new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatRelativeTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '-';
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60_000);
  if (diffMin < 1) return 'Baru saja';
  if (diffMin < 60) return `${diffMin} mnt lalu`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} jam lalu`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 30) return `${diffDay} hari lalu`;
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(isoDate: string | null | undefined): string {
  if (!isoDate) return '-';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(clamped / 3600);
  const m = Math.floor((clamped % 3600) / 60);
  const s = clamped % 60;
  const pad = (v: number) => String(v).padStart(2, '0');
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

export function formatDurationSeconds(seconds: number): string {
  if (seconds < 60) return `${seconds} dtk`;
  const mins = Math.floor(seconds / 60);
  const rem = seconds % 60;
  return rem > 0 ? `${mins} mnt ${rem} dtk` : `${mins} mnt`;
}

export function getAvatarUrl(
  avatarUrl: string | null | undefined,
  fallbackName = 'BelajarKita',
): string {
  if (avatarUrl && avatarUrl.trim().length > 0) {
    return avatarUrl;
  }
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(
    fallbackName.trim() || 'BK',
  )}&background=5b42f3&color=fff&size=128`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Mirrors backend DiscussionService.create 12-rule validation before submit.
 */
export function buildCreateDiscussionPayload(input: {
  title: string;
  content: string;
  category: DiscussionCategory;
  tryoutQuestionId?: number | null;
  lessonId?: number | null;
  bountyCoins?: number;
}): CreateDiscussionDto {
  return {
    title: input.title.trim(),
    content: input.content.trim(),
    category: input.category,
    tryoutQuestionId:
      input.category === 'TRYOUT_QUESTION'
        ? (input.tryoutQuestionId ?? null)
        : null,
    lessonId:
      input.category === 'COURSE_LESSON' ? (input.lessonId ?? null) : null,
    bountyCoins: input.bountyCoins ?? 0,
  };
}
