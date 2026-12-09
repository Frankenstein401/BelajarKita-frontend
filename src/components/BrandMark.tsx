import { cn } from '@/lib/cn';

/**
 * Student Notebook modular brand mark for BelajarKita:
 * Official Ronas IT ink spine (#000000 / currentColor), Electric Violet page (#8044FF),
 * and Mint Highlighter bookmark (#A0FF83).
 */
export function BrandMark({
  size = 26,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn('shrink-0', className)}
    >
      <rect x="3.5" y="3" width="6.5" height="22" rx="3.25" fill="#8044FF" />
      <path
        d="M12.5 4.5C12.5 3.67157 13.1716 3 14 3H18.5C21.5376 3 24 5.46243 24 8.5C24 11.5376 21.5376 14 18.5 14H14C13.1716 14 12.5 13.3284 12.5 12.5V4.5Z"
        fill="#A0FF83"
      />
      <path
        d="M12.5 16.5C12.5 15.6716 13.1716 15 14 15H19.5C22.2614 15 24.5 17.2386 24.5 20C24.5 22.7614 22.2614 25 19.5 25H14C13.1716 25 12.5 24.3284 12.5 23.5V16.5Z"
        fill="#ED9AFF"
      />
    </svg>
  );
}
