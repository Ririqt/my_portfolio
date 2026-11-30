interface BrandLogoProps {
  className?: string;
}

/**
 * Geometric MR monogram faithfully reproducing the owner's personal mark.
 * Uses currentColor so it stays razor-sharp in both light and dark themes.
 */
export function BrandLogo({ className = 'h-6 w-auto' }: BrandLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="4.25 4.25 86.5 47.5"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {/* Geometric M: enclosed bottom bar + inner V */}
      <path
        d="M6 4.25V50H41V4.25"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      <path
        d="M6 6L23.5 34.5L41 6"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="butt"
        strokeLinejoin="miter"
        strokeMiterlimit="2.5"
      />

      {/* Geometric R: single continuous path for seamless 90° corners, D-bowl, crossbar, and diagonal */}
      <path
        d="M54 6L87 50H54V6H72.75A14.25 14.25 0 0 1 72.75 34.5H54"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="butt"
        strokeLinejoin="miter"
        strokeMiterlimit="2.5"
      />
    </svg>
  );
}
