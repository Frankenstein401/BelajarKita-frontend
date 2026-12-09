import { cn } from '@/lib/cn';

/**
 * Hand-drawn pink highlighter marker scribble beside primary section titles
 * ("Kursus Saya" / "Ruang Belajar"), modeled after Ronas IT Dribbble #26100673.
 */
export function HighlighterScribble({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 132 28"
      width={110}
      height={24}
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0 select-none', className)}
    >
      <path
        d="M6 10.5C38 6.5 88 5.2 124 7.8C92 10.8 40 13.4 13 17.5C48 15.2 94 14.6 118 17.2C88 20.1 52 21.8 26 23.5"
        stroke="#ED9AFF"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Hand-drawn 6-petal notebook flower doodle for the Hero stage.
 */
export function NotebookFlowerDoodle({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 96 96"
      width={84}
      height={84}
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0 select-none', className)}
    >
      <path
        d="M48 46C42 20 56 10 58 28C60 40 51 45 48 46ZM48 46C68 24 86 34 70 46C60 53 51 48 48 46ZM48 46C76 48 82 68 63 64C54 62 50 51 48 46ZM48 46C58 72 42 86 40 67C39 56 45 49 48 46ZM48 46C24 68 10 54 27 44C36 39 44 44 48 46ZM48 46C18 38 18 18 36 27C43 31 46 41 48 46Z"
        stroke="#ED9AFF"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Hand-drawn 8-point mint starburst doodle for the Hero stage.
 */
export function NotebookStarburstDoodle({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 76 76"
      width={62}
      height={62}
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0 select-none', className)}
    >
      <path
        d="M38 7L42 29L61 15L47 34L69 38L47 43L60 61L41 48L38 69L34 48L15 60L28 42L7 38L28 33L16 15L34 29L38 7Z"
        stroke="#A0FF83"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Hand-drawn curly loop arrow pointing down to the primary onboarding CTA.
 */
export function NotebookLoopArrowDoodle({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 72 76"
      width={58}
      height={62}
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0 select-none', className)}
    >
      <path
        d="M16 10C36 10 58 18 54 31C50 42 29 38 33 27C37 17 56 26 48 46C43 57 35 63 31 67"
        stroke="#000000"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M23 55L30 68L45 62"
        stroke="#000000"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export type NotebookCardTone = 'mint' | 'pink' | 'lavender';

export function getNotebookCardTone(index: number): {
  tone: NotebookCardTone;
  bgClass: string;
  pillClass: string;
  trackClass: string;
  fillClass: string;
} {
  const mod = Math.abs(index) % 3;
  if (mod === 0) {
    return {
      tone: 'mint',
      bgClass: 'bg-[#A0FF83] text-[#000000]',
      pillClass: 'bg-[#8044FF] text-white',
      trackClass: 'bg-[#000000]/15',
      fillClass: 'bg-[#000000]',
    };
  }
  if (mod === 1) {
    return {
      tone: 'pink',
      bgClass: 'bg-[#ED9AFF] text-[#000000]',
      pillClass: 'bg-[#000000] text-white',
      trackClass: 'bg-[#000000]/15',
      fillClass: 'bg-[#000000]',
    };
  }
  return {
    tone: 'lavender',
    bgClass: 'bg-[#E9D5FF] text-[#000000]',
    pillClass: 'bg-[#6044FF] text-white',
    trackClass: 'bg-[#000000]/15',
    fillClass: 'bg-[#6044FF]',
  };
}

/**
 * Circular 44x44 ink badge with hand-drawn subject scribble motif,
 * matching the "My lessons" row badges in Ronas IT Dribbble #26100673.
 */
export function SubjectScribbleBadge({
  category,
  seed = 0,
  className,
}: {
  category?: string;
  seed?: number;
  className?: string;
}) {
  const norm = (category ?? '').toLowerCase();
  const variant = norm.includes('matematika')
    ? 1
    : norm.includes('sains')
      ? 2
      : norm.includes('osn')
        ? 3
        : Math.abs(seed) % 4;

  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#111216] text-[#5CF281] ring-1 ring-black/10 dark:ring-white/15',
        className,
      )}
    >
      {variant === 0 && (
        <svg viewBox="0 0 36 36" width={28} height={28} fill="none">
          <path
            d="M7 14L22 7M6 20L28 9M8 26L30 15M14 29L29 22"
            stroke="#A0FF83"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
      )}
      {variant === 1 && (
        <svg viewBox="0 0 36 36" width={28} height={28} fill="none">
          <path
            d="M7 24C12 10 18 10 22 18C25 24 28 22 30 12"
            stroke="#A0FF83"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          <circle cx="15" cy="14" r="2.2" fill="#E9D5FF" />
        </svg>
      )}
      {variant === 2 && (
        <svg viewBox="0 0 36 36" width={28} height={28} fill="none">
          <ellipse
            cx="18"
            cy="18"
            rx="11"
            ry="5"
            transform="rotate(-28 18 18)"
            stroke="#A0FF83"
            strokeWidth="2"
          />
          <ellipse
            cx="18"
            cy="18"
            rx="11"
            ry="5"
            transform="rotate(32 18 18)"
            stroke="#ED9AFF"
            strokeWidth="2"
          />
          <circle cx="18" cy="18" r="2.3" fill="#FFFFFF" />
        </svg>
      )}
      {variant === 3 && (
        <svg viewBox="0 0 36 36" width={28} height={28} fill="none">
          <path
            d="M11 11C18 7 27 13 24 20C21 27 10 27 10 19C10 12 22 11 26 23"
            stroke="#E9D5FF"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
      )}
    </span>
  );
}
