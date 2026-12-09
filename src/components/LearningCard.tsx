import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BookOpen,
  Clock,
  Eye,
  MoreHorizontal,
  Pencil,
  Share2,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { formatRelativeTime } from '@/lib/format';
import { ProgressRing } from '@/components/ProgressRing';
import { SubjectScribbleBadge } from '@/components/NotebookDoodles';
import { TrenningIllustration } from '@/components/TrenningIllustration';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export interface LearningCardMetric {
  value: number | null | undefined;
  label: string;
  tooltip?: string;
}

export interface LearningCardData {
  id: number | string;
  kind: 'course' | 'tryout';
  title: string;
  slug?: string;
  href?: string;
  targetPath?: string;
  thumbnailUrl?: string | null;
  illustrationVariant?: number;
  topLeftBadge: string;
  topRightBadge?: string | null;
  metricLeft: LearningCardMetric;
  metricRight?: LearningCardMetric;
  tags: string[];
  updatedAt: string;
  countLabel: string;
}

export interface LearningCardProps {
  id?: number | string;
  href?: string;
  to?: string;
  title?: string;
  thumbnailUrl?: string | null;
  illustrationVariant?: number;
  topBadge?: string;
  statusBadge?: string | null;
  primaryMetric?: LearningCardMetric;
  secondaryMetric?: LearningCardMetric;
  tags?: string[];
  metaText?: string;
  kind?: 'course' | 'tryout';
  viewMode?: 'grid' | 'list';
  staggerIndex?: number;
  index?: number;
  onShare?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  className?: string;
  // Backward-compatible legacy props while callers migrate to flat props
  item?: LearningCardData;
  onOpen?: () => void;
  onSecondaryAction?: (e: React.MouseEvent) => void;
}

const STAGGER_CLASSES = [
  'stagger-1',
  'stagger-2',
  'stagger-3',
  'stagger-4',
  'stagger-5',
  'stagger-6',
] as const;

export function LearningCard({
  id,
  href,
  to,
  title,
  thumbnailUrl,
  illustrationVariant,
  topBadge,
  statusBadge,
  primaryMetric,
  secondaryMetric,
  tags,
  metaText,
  kind,
  viewMode = 'grid',
  staggerIndex,
  index,
  onShare,
  onEdit,
  onDelete,
  className,
  item,
  onSecondaryAction,
}: LearningCardProps) {
  const [imgError, setImgError] = useState(false);
  const resolvedId = id ?? item?.id ?? 0;
  const resolvedKind = kind ?? item?.kind ?? 'course';
  const resolvedTitle = title ?? item?.title ?? 'Materi BelajarKita';
  const resolvedHref =
    href ??
    to ??
    item?.href ??
    item?.targetPath ??
    (item
      ? item.kind === 'course'
        ? `/courses/${item.slug ?? item.id}`
        : `/tryouts/${item.id}`
      : '#');
  const resolvedThumbnailUrl =
    thumbnailUrl !== undefined ? thumbnailUrl : item?.thumbnailUrl;

  useEffect(() => {
    setImgError(false);
  }, [resolvedThumbnailUrl]);

  const showImage = Boolean(resolvedThumbnailUrl) && !imgError;
  const resolvedIllustrationVariant =
    illustrationVariant ?? item?.illustrationVariant;
  const resolvedTopBadge = topBadge ?? item?.topLeftBadge;
  const resolvedStatusBadge =
    statusBadge !== undefined ? statusBadge : item?.topRightBadge;
  const resolvedPrimaryMetric: LearningCardMetric = primaryMetric ??
    item?.metricLeft ?? { label: 'Progres', value: null };
  const resolvedSecondaryMetric: LearningCardMetric | undefined =
    secondaryMetric ?? item?.metricRight;
  const resolvedTags = tags ?? item?.tags ?? [];
  const resolvedMetaText =
    metaText ??
    (item
      ? `Diperbarui ${formatRelativeTime(item.updatedAt)} • ${item.countLabel}`
      : '');

  const numericSeed =
    typeof resolvedId === 'number'
      ? resolvedId + (resolvedKind === 'tryout' ? 3 : 0)
      : `${resolvedKind}-${resolvedId}`;

  const effectiveIndex =
    typeof staggerIndex === 'number' ? staggerIndex : index;
  const staggerClass =
    typeof effectiveIndex === 'number' &&
    effectiveIndex >= 0 &&
    effectiveIndex < 6
      ? STAGGER_CLASSES[effectiveIndex]
      : undefined;

  const isDraftBadge =
    typeof resolvedStatusBadge === 'string' &&
    resolvedStatusBadge.toLowerCase().includes('draft');

  const handleShare = () => {
    if (onShare) {
      onShare();
      return;
    }
    if (onSecondaryAction) {
      onSecondaryAction({
        stopPropagation: () => {},
        preventDefault: () => {},
      } as React.MouseEvent);
      return;
    }
    try {
      const shareUrl =
        typeof window !== 'undefined'
          ? new URL(resolvedHref, window.location.origin).toString()
          : resolvedHref;
      void navigator.clipboard?.writeText(shareUrl);
    } catch {
      // Ignore clipboard permission errors in restricted contexts
    }
  };

  const renderCardActions = () => (
    <div className="flex items-center gap-1.5 shrink-0">
      <Link
        to={resolvedHref}
        aria-label={`Lihat detail ${resolvedTitle}`}
        title="Lihat Detail"
        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-[color,border-color,background-color,transform] duration-150 ease-[var(--ease-ui)] hover:border-primary/40 hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]"
      >
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={`Menu opsi untuk ${resolvedTitle}`}
            title="Opsi lainnya"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-[color,border-color,background-color,transform] duration-150 ease-[var(--ease-ui)] hover:border-primary/40 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98] cursor-pointer"
          >
            <MoreHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-48">
          <DropdownMenuItem asChild>
            <Link to={resolvedHref} className="cursor-pointer">
              <Eye className="h-4 w-4" aria-hidden="true" />
              <span>Lihat Detail</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={handleShare} className="cursor-pointer">
            <Share2 className="h-4 w-4" aria-hidden="true" />
            <span>Bagikan Tautan</span>
          </DropdownMenuItem>
          {(onEdit || onDelete) && <DropdownMenuSeparator />}
          {onEdit && (
            <DropdownMenuItem onSelect={onEdit} className="cursor-pointer">
              <Pencil className="h-4 w-4" aria-hidden="true" />
              <span>Edit</span>
            </DropdownMenuItem>
          )}
          {onDelete && (
            <DropdownMenuItem
              variant="destructive"
              onSelect={onDelete}
              className="cursor-pointer"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Hapus</span>
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );

  if (viewMode === 'list') {
    return (
      <Card
        className={cn(
          'animate-fade-up flex-col justify-between gap-4 rounded-[20px] border border-transparent bg-[#F4F5FA] p-4 shadow-none ring-0 transition-[border-color,background-color,transform] duration-150 ease-[var(--ease-ui)] hover:border-border dark:bg-[#171922] sm:flex-row sm:items-center',
          staggerClass,
          className,
        )}
      >
        <div className="flex min-w-0 flex-1 items-center gap-3.5">
          <SubjectScribbleBadge
            category={resolvedTags[0]}
            seed={typeof resolvedId === 'number' ? resolvedId : 0}
          />

          <div className="min-w-0 flex-1">
            <h3 className="min-w-0">
              <Link
                to={resolvedHref}
                className="line-clamp-1 rounded-sm text-[14px] font-semibold leading-5 text-foreground transition-colors duration-150 ease-[var(--ease-ui)] hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {resolvedTitle}
              </Link>
            </h3>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {resolvedTags.slice(0, 3).map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="rounded-md px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
                >
                  {tag}
                </Badge>
              ))}
              {resolvedMetaText && (
                <span className="ml-0.5 text-[11px] text-muted-foreground tabular-nums truncate">
                  {resolvedMetaText}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-5 sm:justify-end shrink-0">
          <div className="flex items-center gap-4">
            <ProgressRing
              label={resolvedPrimaryMetric.label}
              value={resolvedPrimaryMetric.value}
              tooltip={
                resolvedPrimaryMetric.tooltip ??
                `Persentase ${resolvedPrimaryMetric.label.toLowerCase()} pada materi ini`
              }
              size={28}
            />
            {resolvedSecondaryMetric && (
              <ProgressRing
                label={resolvedSecondaryMetric.label}
                value={resolvedSecondaryMetric.value}
                tooltip={
                  resolvedSecondaryMetric.tooltip ??
                  `Persentase ${resolvedSecondaryMetric.label.toLowerCase()} pada materi ini`
                }
                size={28}
              />
            )}
          </div>
          {renderCardActions()}
        </div>
      </Card>
    );
  }

  return (
    <Card
      className={cn(
        'animate-fade-up h-full gap-0 rounded-[22px] border border-border bg-card p-3.5 shadow-none ring-0 transition-[border-color,transform] duration-150 ease-[var(--ease-ui)] hover:-translate-y-0.5 hover:border-[#000000]/35 dark:hover:border-[#A0FF83]/40',
        staggerClass,
        className,
      )}
    >
      {/* Thumbnail Banner */}
      <div className="relative h-[116px] w-full overflow-hidden rounded-2xl bg-[#F4F5FA] dark:bg-muted">
        <Link
          to={resolvedHref}
          tabIndex={-1}
          aria-hidden="true"
          className="block h-full w-full"
        >
          {showImage ? (
            <img
              src={resolvedThumbnailUrl!}
              alt={resolvedTitle}
              width={360}
              height={100}
              loading="lazy"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <TrenningIllustration
              seed={numericSeed}
              variant={resolvedIllustrationVariant}
            />
          )}
        </Link>

        {resolvedTopBadge && (
          <span className="pointer-events-none absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-[#000000] px-3 py-0.5 text-[11px] font-bold leading-4 text-white">
            {resolvedTopBadge}
          </span>
        )}

        {resolvedStatusBadge && (
          <span className="pointer-events-none absolute top-2 right-2 inline-flex items-center gap-1.5 rounded-md border border-border/70 bg-card/95 px-2 py-0.5 text-[11px] font-medium leading-4 text-foreground shadow-xs">
            <span
              aria-hidden="true"
              className={cn(
                'h-1.5 w-1.5 rounded-full',
                isDraftBadge ? 'bg-amber-500' : 'bg-emerald-500',
              )}
            />
            {resolvedStatusBadge}
          </span>
        )}
      </div>

      {/* Semantic Title Link (2-line clamped) */}
      <h3 className="mt-3 min-h-[40px]">
        <Link
          to={resolvedHref}
          className="line-clamp-2 rounded-sm text-[14px] font-semibold leading-5 text-foreground transition-colors duration-150 ease-[var(--ease-ui)] hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          {resolvedTitle}
        </Link>
      </h3>

      {/* Dual Radial Progress Metrics (no vertical divider) */}
      <div className="mt-3 grid grid-cols-2 gap-3 py-1">
        <ProgressRing
          label={resolvedPrimaryMetric.label}
          value={resolvedPrimaryMetric.value}
          tooltip={
            resolvedPrimaryMetric.tooltip ??
            `Persentase ${resolvedPrimaryMetric.label.toLowerCase()} pada materi ini`
          }
          size={28}
        />
        {resolvedSecondaryMetric && (
          <ProgressRing
            label={resolvedSecondaryMetric.label}
            value={resolvedSecondaryMetric.value}
            tooltip={
              resolvedSecondaryMetric.tooltip ??
              `Persentase ${resolvedSecondaryMetric.label.toLowerCase()} pada materi ini`
            }
            size={28}
          />
        )}
      </div>

      {/* Category Tags */}
      <div className="mt-3 flex min-h-[24px] flex-wrap items-center gap-1.5">
        {resolvedTags.slice(0, 3).map((tag) => (
          <Badge
            key={tag}
            variant="secondary"
            className="rounded-md px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
          >
            {tag}
          </Badge>
        ))}
      </div>

      {/* Footer Metadata & Actions */}
      <div className="mt-auto pt-3">
        <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-3">
          <div className="flex min-w-0 items-center gap-1.5 text-[11px] text-muted-foreground tabular-nums">
            {resolvedKind === 'tryout' ? (
              <Clock
                className="h-3.5 w-3.5 shrink-0 text-muted-foreground/80"
                aria-hidden="true"
              />
            ) : (
              <BookOpen
                className="h-3.5 w-3.5 shrink-0 text-muted-foreground/80"
                aria-hidden="true"
              />
            )}
            <span className="truncate">{resolvedMetaText}</span>
          </div>

          {renderCardActions()}
        </div>
      </div>
    </Card>
  );
}
