import { useId } from 'react';
import { cn } from '@/lib/cn';

export interface TrenningIllustrationProps {
  seed?: number | string;
  variant?: number;
  className?: string;
}

/**
 * Vivid flat-vector illustrations matching the Fikri Studio / Trenning
 * Specification Board color palette:
 * Violet #7C3AED / #A855F7, Sky #38BDF8 / #60A5FA, Amber #F59E0B / #FCD34D,
 * Emerald #10B981, and crisp white UI surfaces.
 */
export function TrenningIllustration({
  seed = 0,
  variant: explicitVariant,
  className,
}: TrenningIllustrationProps) {
  const uid = useId().replace(/:/g, '');
  const numericSeed =
    typeof seed === 'number'
      ? Number.isFinite(seed)
        ? Math.abs(Math.trunc(seed))
        : 0
      : Array.from(seed).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const variant =
    typeof explicitVariant === 'number' && Number.isFinite(explicitVariant)
      ? Math.abs(Math.trunc(explicitVariant)) % 6
      : numericSeed % 6;

  return (
    <div
      aria-hidden="true"
      className={cn(
        'relative h-full w-full overflow-hidden select-none bg-[#FDE08B]',
        className,
      )}
    >
      {/* Variant 0: Warm Golden Backdrop + Vivid Violet Laptop & Aa Card */}
      {variant === 0 && (
        <svg
          viewBox="0 0 320 120"
          className="h-full w-full"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${uid}-bg0`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FCD373" />
              <stop offset="60%" stopColor="#FDE69E" />
              <stop offset="100%" stopColor="#F9C06B" />
            </linearGradient>
          </defs>
          <rect width="320" height="120" fill={`url(#${uid}-bg0)`} />
          <circle cx="48" cy="24" r="38" fill="#FFFFFF" fillOpacity="0.22" />
          <circle cx="290" cy="108" r="42" fill="#F59E0B" fillOpacity="0.24" />
          {/* Tilted Violet Laptop */}
          <g transform="translate(64,18) rotate(-7)">
            <rect x="4" y="6" width="114" height="72" rx="10" fill="#4C1D95" fillOpacity="0.16" />
            <rect width="114" height="72" rx="10" fill="#7C3AED" />
            <rect x="7" y="7" width="100" height="54" rx="6" fill="#A78BFA" />
            <rect x="16" y="16" width="42" height="7" rx="3.5" fill="#FFFFFF" />
            <rect x="16" y="29" width="68" height="4.5" rx="2.25" fill="#EDE9FE" />
            <rect x="16" y="39" width="54" height="4.5" rx="2.25" fill="#EDE9FE" />
            <rect x="-10" y="68" width="134" height="9" rx="4.5" fill="#6D28D9" />
          </g>
          {/* Floating Aa Card */}
          <g transform="translate(204,14) rotate(5)">
            <rect x="3" y="4" width="66" height="44" rx="9" fill="#0F172A" fillOpacity="0.1" />
            <rect width="66" height="44" rx="9" fill="#FFFFFF" />
            <rect x="5" y="5" width="56" height="34" rx="6" fill="#EDE9FE" />
            <text
              x="16"
              y="29"
              fontSize="21"
              fontWeight="700"
              fontFamily="Inter, sans-serif"
              fill="#7C3AED"
            >
              Aa
            </text>
          </g>
          {/* Sky Blue Mini Note */}
          <g transform="translate(216,66) rotate(-4)">
            <rect width="74" height="36" rx="8" fill="#38BDF8" />
            <rect x="10" y="10" width="44" height="5" rx="2.5" fill="#FFFFFF" />
            <rect x="10" y="20" width="32" height="5" rx="2.5" fill="#E0F2FE" />
          </g>
          <circle cx="38" cy="88" r="11" fill="#10B981" />
        </svg>
      )}

      {/* Variant 1: Vivid Sky Blue Backdrop + White Wireframe & Amber Notes */}
      {variant === 1 && (
        <svg
          viewBox="0 0 320 120"
          className="h-full w-full"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${uid}-bg1`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#67C6FF" />
              <stop offset="60%" stopColor="#8FD7FF" />
              <stop offset="100%" stopColor="#58B4F6" />
            </linearGradient>
          </defs>
          <rect width="320" height="120" fill={`url(#${uid}-bg1)`} />
          <circle cx="278" cy="22" r="34" fill="#FFFFFF" fillOpacity="0.2" />
          {/* Tilted Wireframe Sheet */}
          <g transform="translate(98,10) rotate(-8)">
            <rect x="4" y="5" width="92" height="98" rx="11" fill="#0F172A" fillOpacity="0.12" />
            <rect width="92" height="98" rx="11" fill="#FFFFFF" />
            <rect x="10" y="12" width="72" height="30" rx="6" fill="#C4B5FD" />
            <circle cx="25" cy="27" r="7" fill="#7C3AED" />
            <rect x="38" y="24" width="34" height="5.5" rx="2.75" fill="#FFFFFF" />
            <rect x="10" y="50" width="46" height="5.5" rx="2.75" fill="#94A3B8" />
            <rect x="10" y="62" width="68" height="5" rx="2.5" fill="#CBD5E1" />
            <rect x="10" y="73" width="54" height="5" rx="2.5" fill="#E2E8F0" />
          </g>
          {/* Warm Amber Sticky Note */}
          <g transform="translate(24,36) rotate(-11)">
            <rect x="2" y="4" width="56" height="36" rx="8" fill="#0F172A" fillOpacity="0.1" />
            <rect width="56" height="36" rx="8" fill="#F59E0B" />
            <rect x="9" y="10" width="36" height="4.5" rx="2.25" fill="#FFFFFF" />
            <rect x="9" y="19" width="26" height="4.5" rx="2.25" fill="#FEF3C7" />
          </g>
          {/* Spiral Notebook Card */}
          <g transform="translate(208,40) rotate(7)">
            <rect x="3" y="4" width="80" height="60" rx="9" fill="#0F172A" fillOpacity="0.12" />
            <rect width="80" height="60" rx="9" fill="#FFFFFF" />
            <rect width="80" height="14" rx="6" fill="#F97316" />
            <line x1="12" y1="28" x2="68" y2="28" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
            <line x1="12" y1="39" x2="68" y2="39" stroke="#E2E8F0" strokeWidth="4" strokeLinecap="round" />
            <line x1="12" y1="50" x2="48" y2="50" stroke="#E2E8F0" strokeWidth="4" strokeLinecap="round" />
          </g>
        </svg>
      )}

      {/* Variant 2: Rich Lavender-Violet Backdrop + Golden Diagonal Ruler & Aa */}
      {variant === 2 && (
        <svg
          viewBox="0 0 320 120"
          className="h-full w-full"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${uid}-bg2`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#C084FC" />
              <stop offset="55%" stopColor="#A78BFA" />
              <stop offset="100%" stopColor="#9333EA" />
            </linearGradient>
          </defs>
          <rect width="320" height="120" fill={`url(#${uid}-bg2)`} />
          <circle cx="44" cy="96" r="44" fill="#FFFFFF" fillOpacity="0.14" />
          {/* Crisp White Typography Sheet */}
          <g transform="translate(32,16)">
            <rect x="4" y="5" width="172" height="86" rx="11" fill="#1E1B4B" fillOpacity="0.16" />
            <rect width="172" height="86" rx="11" fill="#FFFFFF" />
            <rect x="12" y="12" width="76" height="48" rx="8" fill="#DBEAFE" />
            <text
              x="25"
              y="44"
              fontSize="24"
              fontWeight="700"
              fontFamily="Inter, sans-serif"
              fill="#6D28D9"
            >
              Aa
            </text>
            <rect x="98" y="16" width="58" height="6.5" rx="3.25" fill="#94A3B8" />
            <rect x="98" y="29" width="46" height="5" rx="2.5" fill="#CBD5E1" />
            <rect x="98" y="40" width="52" height="5" rx="2.5" fill="#E2E8F0" />
            <rect x="12" y="68" width="144" height="6" rx="3" fill="#EDE9FE" />
          </g>
          {/* Bright Golden Ruler */}
          <g transform="translate(116,58) rotate(-13)">
            <rect x="2" y="4" width="166" height="24" rx="6" fill="#0F172A" fillOpacity="0.16" />
            <rect width="166" height="24" rx="6" fill="#F59E0B" />
            <line x1="20" y1="0" x2="20" y2="9" stroke="#FEF3C7" strokeWidth="2.5" />
            <line x1="42" y1="0" x2="42" y2="7" stroke="#FEF3C7" strokeWidth="2.5" />
            <line x1="64" y1="0" x2="64" y2="10" stroke="#FEF3C7" strokeWidth="2.5" />
            <line x1="86" y1="0" x2="86" y2="7" stroke="#FEF3C7" strokeWidth="2.5" />
            <line x1="108" y1="0" x2="108" y2="10" stroke="#FEF3C7" strokeWidth="2.5" />
            <line x1="130" y1="0" x2="130" y2="7" stroke="#FEF3C7" strokeWidth="2.5" />
          </g>
          <circle cx="264" cy="30" r="15" fill="#38BDF8" />
          <circle cx="264" cy="30" r="6.5" fill="#FFFFFF" />
        </svg>
      )}

      {/* Variant 3: Bright Azure Blue Backdrop + Sunny Badge & Violet Video Card */}
      {variant === 3 && (
        <svg
          viewBox="0 0 320 120"
          className="h-full w-full"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${uid}-bg3`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="60%" stopColor="#60A5FA" />
              <stop offset="100%" stopColor="#818CF8" />
            </linearGradient>
          </defs>
          <rect width="320" height="120" fill={`url(#${uid}-bg3)`} />
          <circle cx="80" cy="68" r="32" fill="#FACC15" />
          <circle cx="68" cy="62" r="5" fill="#6D28D9" />
          <circle cx="92" cy="62" r="5" fill="#6D28D9" />
          <path
            d="M68 78 Q80 88 92 78"
            stroke="#6D28D9"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
          <g transform="translate(142,18) rotate(5)">
            <rect x="4" y="5" width="130" height="80" rx="11" fill="#0F172A" fillOpacity="0.16" />
            <rect width="130" height="80" rx="11" fill="#FFFFFF" />
            <rect x="10" y="10" width="110" height="60" rx="8" fill="#7C3AED" />
            <circle cx="65" cy="40" r="16" fill="#FFFFFF" fillOpacity="0.22" />
            <polygon points="60,31 60,49 75,40" fill="#FFFFFF" />
          </g>
          <rect x="26" y="20" width="38" height="22" rx="6" fill="#10B981" transform="rotate(-8 26 20)" />
        </svg>
      )}

      {/* Variant 4: Rich Amber-Gold Backdrop + Deep Violet Tablet & Emerald Pill */}
      {variant === 4 && (
        <svg
          viewBox="0 0 320 120"
          className="h-full w-full"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${uid}-bg4`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FBBF24" />
              <stop offset="55%" stopColor="#FDE047" />
              <stop offset="100%" stopColor="#FB923C" />
            </linearGradient>
          </defs>
          <rect width="320" height="120" fill={`url(#${uid}-bg4)`} />
          <g transform="translate(56,16) rotate(-5)">
            <rect x="4" y="6" width="122" height="82" rx="11" fill="#0F172A" fillOpacity="0.16" />
            <rect width="122" height="82" rx="11" fill="#6D28D9" />
            <rect x="8" y="8" width="106" height="66" rx="7" fill="#8B5CF6" />
            <circle cx="32" cy="29" r="10" fill="#FACC15" />
            <rect x="50" y="25" width="50" height="6.5" rx="3.25" fill="#FFFFFF" />
            <rect x="20" y="48" width="80" height="5.5" rx="2.75" fill="#EDE9FE" />
            <rect x="20" y="59" width="58" height="5.5" rx="2.75" fill="#DDD6FE" />
          </g>
          <g transform="translate(204,18) rotate(4)">
            <rect x="3" y="4" width="70" height="46" rx="9" fill="#0F172A" fillOpacity="0.12" />
            <rect width="70" height="46" rx="9" fill="#FFFFFF" />
            <text
              x="18"
              y="31"
              fontSize="21"
              fontWeight="700"
              fontFamily="Inter, sans-serif"
              fill="#38BDF8"
            >
              UI
            </text>
          </g>
          <g transform="translate(206,74)">
            <rect width="68" height="26" rx="8" fill="#10B981" />
            <rect x="14" y="11" width="40" height="4.5" rx="2.25" fill="#FFFFFF" />
          </g>
        </svg>
      )}

      {/* Variant 5: Warm Peach-Amber & Lavender Backdrop + Crisp Checklist */}
      {variant === 5 && (
        <svg
          viewBox="0 0 320 120"
          className="h-full w-full"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${uid}-bg5`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="52%" stopColor="#FDBA74" />
              <stop offset="100%" stopColor="#C4B5FD" />
            </linearGradient>
          </defs>
          <rect width="320" height="120" fill={`url(#${uid}-bg5)`} />
          <g transform="translate(82,14) rotate(-6)">
            <rect x="4" y="6" width="138" height="90" rx="11" fill="#0F172A" fillOpacity="0.14" />
            <rect width="138" height="90" rx="11" fill="#FFFFFF" />
            <rect x="14" y="14" width="20" height="20" rx="6" fill="#7C3AED" />
            <path
              d="M20 24 L23 27 L29 20"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <rect x="42" y="20" width="78" height="6.5" rx="3.25" fill="#94A3B8" />
            <rect x="14" y="42" width="20" height="20" rx="6" fill="#10B981" />
            <path
              d="M20 52 L23 55 L29 48"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <rect x="42" y="48" width="68" height="6.5" rx="3.25" fill="#CBD5E1" />
            <rect x="14" y="70" width="108" height="6.5" rx="3.25" fill="#E2E8F0" />
          </g>
          <circle cx="264" cy="34" r="16" fill="#38BDF8" />
          <circle cx="264" cy="34" r="7" fill="#FFFFFF" />
          <circle cx="42" cy="84" r="14" fill="#F59E0B" />
        </svg>
      )}
    </div>
  );
}
