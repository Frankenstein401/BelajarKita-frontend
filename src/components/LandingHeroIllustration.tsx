import { cn } from '@/lib/cn';

/**
 * Custom flat-editorial vector illustration for the BelajarKita hero stage.
 * Depicts collaborative study with laptops, structured lesson cards, and focus desk.
 */
export function LandingHeroIllustration({
  className,
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 920 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn('w-full h-auto block select-none', className)}
    >
      {/* Ambient botanical leaves left & right */}
      <g opacity="0.92">
        <path
          d="M96 320C96 276 74 246 42 234C54 274 68 304 96 320Z"
          fill="#D9F99D"
          stroke="#140A38"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M112 320C114 268 106 232 132 198C152 240 144 286 112 320Z"
          fill="#BEF264"
          stroke="#140A38"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <rect
          x="82"
          y="290"
          width="48"
          height="30"
          rx="4"
          fill="#F8FAFC"
          stroke="#140A38"
          strokeWidth="2.5"
        />
      </g>

      {/* Stacked study books & desk plant right */}
      <g>
        <rect
          x="742"
          y="286"
          width="110"
          height="17"
          rx="5"
          fill="#BAE6FD"
          stroke="#140A38"
          strokeWidth="2.5"
        />
        <rect
          x="750"
          y="269"
          width="96"
          height="17"
          rx="5"
          fill="#FDE68A"
          stroke="#140A38"
          strokeWidth="2.5"
        />
        <rect
          x="758"
          y="252"
          width="82"
          height="17"
          rx="5"
          fill="#DDD6FE"
          stroke="#140A38"
          strokeWidth="2.5"
        />
        <rect
          x="778"
          y="222"
          width="40"
          height="30"
          rx="4"
          fill="#FEF3C7"
          stroke="#140A38"
          strokeWidth="2.5"
        />
        <path
          d="M798 222C798 200 784 186 772 178C772 196 780 212 798 222Z"
          fill="#84CC16"
          stroke="#140A38"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M798 222C804 196 818 184 830 176C828 196 818 212 798 222Z"
          fill="#A3E635"
          stroke="#140A38"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </g>

      {/* Geometric editorial accents */}
      <path
        d="M174 52L180 65L194 67L183 76L186 90L174 83L162 90L165 76L154 67L168 65L174 52Z"
        fill="#FCD34D"
        stroke="#140A38"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <polygon
        points="742,48 764,62 746,82"
        fill="#38BDF8"
        stroke="#140A38"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle
        cx="132"
        cy="132"
        r="9"
        fill="#A3E635"
        stroke="#140A38"
        strokeWidth="2.2"
      />
      <rect
        x="792"
        y="124"
        width="18"
        height="18"
        rx="4"
        transform="rotate(14 792 124)"
        fill="#C4B5FD"
        stroke="#140A38"
        strokeWidth="2.2"
      />

      {/* Left floating study screen card */}
      <g>
        <rect
          x="182"
          y="108"
          width="174"
          height="136"
          rx="12"
          fill="#FFFFFF"
          stroke="#140A38"
          strokeWidth="2.5"
        />
        <rect
          x="194"
          y="120"
          width="150"
          height="20"
          rx="6"
          fill="#F1F5F9"
        />
        <circle cx="206" cy="130" r="3.5" fill="#7C3AED" />
        <rect x="216" y="127" width="68" height="6" rx="3" fill="#CBD5E1" />
        {/* Left student inside card */}
        <circle
          cx="256"
          cy="176"
          r="20"
          fill="#FDE68A"
          stroke="#140A38"
          strokeWidth="2.5"
        />
        <path
          d="M238 172C242 156 266 154 274 168C264 166 250 166 238 172Z"
          fill="#140A38"
        />
        <circle cx="250" cy="176" r="2.2" fill="#140A38" />
        <circle cx="262" cy="176" r="2.2" fill="#140A38" />
        <path
          d="M251 184C254 187 259 187 262 184"
          stroke="#140A38"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M222 244C224 214 238 202 256 202C274 202 288 214 290 244Z"
          fill="#A855F7"
          stroke="#140A38"
          strokeWidth="2.5"
        />
        <polygon
          points="290,214 334,214 326,244 282,244"
          fill="#140A38"
        />
      </g>

      {/* Right floating study screen card */}
      <g>
        <rect
          x="564"
          y="96"
          width="174"
          height="136"
          rx="12"
          fill="#FFFFFF"
          stroke="#140A38"
          strokeWidth="2.5"
        />
        <rect
          x="576"
          y="108"
          width="150"
          height="20"
          rx="6"
          fill="#ECFCCB"
        />
        <circle cx="588" cy="118" r="3.5" fill="#10B981" />
        <rect x="598" y="115" width="76" height="6" rx="3" fill="#86EFAC" />
        {/* Right student inside card */}
        <circle
          cx="658"
          cy="164"
          r="20"
          fill="#FED7AA"
          stroke="#140A38"
          strokeWidth="2.5"
        />
        <path
          d="M640 160C644 144 670 142 678 158C666 154 652 154 640 160Z"
          fill="#140A38"
        />
        <circle cx="652" cy="164" r="2.2" fill="#140A38" />
        <circle cx="664" cy="164" r="2.2" fill="#140A38" />
        <path
          d="M653 172C656 175 661 175 664 172"
          stroke="#140A38"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M622 232C624 202 640 190 658 190C676 190 692 202 694 232Z"
          fill="#38BDF8"
          stroke="#140A38"
          strokeWidth="2.5"
        />
        <polygon
          points="586,204 630,204 638,232 594,232"
          fill="#FCD34D"
          stroke="#140A38"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </g>

      {/* Center floating Q&A chat card */}
      <g>
        <rect
          x="520"
          y="38"
          width="118"
          height="52"
          rx="10"
          fill="#7C3AED"
          stroke="#140A38"
          strokeWidth="2.5"
        />
        <rect x="536" y="52" width="76" height="7" rx="3.5" fill="#FFFFFF" />
        <rect x="536" y="66" width="52" height="7" rx="3.5" fill="#DDD6FE" />
      </g>

      {/* Foreground center learner at desk */}
      <g>
        {/* Head */}
        <circle
          cx="458"
          cy="148"
          r="34"
          fill="#FDE68A"
          stroke="#140A38"
          strokeWidth="2.8"
        />
        {/* Hair */}
        <path
          d="M424 142C424 114 452 102 478 110C492 114 496 130 492 142C478 134 446 132 424 142Z"
          fill="#140A38"
        />
        {/* Eyes & smile */}
        <circle cx="448" cy="149" r="3" fill="#140A38" />
        <circle cx="468" cy="149" r="3" fill="#140A38" />
        <path
          d="M450 161C455 166 462 166 467 161"
          stroke="#140A38"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Torso */}
        <path
          d="M372 320C374 226 408 192 458 192C508 192 542 226 544 320Z"
          fill="#FACC15"
          stroke="#140A38"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />

        {/* Collar accent */}
        <path
          d="M438 194L458 218L478 194"
          fill="#FFFFFF"
          stroke="#140A38"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Raised friendly wave hand */}
        <path
          d="M522 252L552 212C558 205 568 208 568 218L566 244L542 276"
          fill="#FDE68A"
          stroke="#140A38"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Primary violet laptop */}
        <polygon
          points="386,252 510,252 526,320 398,320"
          fill="#7C3AED"
          stroke="#140A38"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <circle cx="452" cy="288" r="7" fill="#FFFFFF" />
      </g>

      {/* Crisp ground baseline */}
      <line
        x1="48"
        y1="319"
        x2="872"
        y2="319"
        stroke="#140A38"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
