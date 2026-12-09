import { Info } from 'lucide-react';
import { cn } from '@/lib/cn';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export interface ProgressRingProps {
  value: number | null | undefined;
  label: string;
  tooltip?: string;
  size?: number;
  strokeWidth?: number;
  accentColor?: string;
  className?: string;
}

/**
 * Circular SVG progress ring with smooth stroke-dashoffset transition,
 * tabular percentage readout, and optional accessible (i) info tooltip.
 * When `value` is null/undefined, renders neutral track and "-" placeholder.
 */
export function ProgressRing({
  value,
  label,
  tooltip,
  size = 28,
  strokeWidth = 3.4,
  accentColor = '#8044FF',
  className,
}: ProgressRingProps) {
  const hasValue = typeof value === 'number' && !Number.isNaN(value);
  const clamped = hasValue ? Math.max(0, Math.min(100, value)) : 0;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset =
    hasValue && clamped > 0
      ? circumference - (clamped / 100) * circumference
      : circumference;

  return (
    <div className={cn('flex items-center gap-2 min-w-0', className)}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="shrink-0 -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={accentColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          opacity={hasValue && clamped > 0 ? 1 : 0}
          className="transition-[stroke-dashoffset,opacity] duration-300 ease-[var(--ease-ui)]"
        />
      </svg>
      <div className="min-w-0 leading-4">
        <div className="text-[11px] text-muted-foreground truncate">
          {label}
        </div>
        <div className="mt-0.5 flex items-center gap-1">
          <span className="text-[12px] font-semibold text-foreground tabular-nums">
            {hasValue ? `${Math.round(clamped)}%` : '-'}
          </span>
          {tooltip && (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  aria-label={`Informasi ${label}`}
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-muted-foreground/80 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors duration-150 ease-[var(--ease-ui)]"
                >
                  <Info className="h-3 w-3" aria-hidden="true" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="top" sideOffset={4}>
                {tooltip}
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      </div>
    </div>
  );
}
