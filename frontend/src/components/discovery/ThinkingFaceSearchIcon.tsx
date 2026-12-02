import React from 'react';

interface ThinkingFaceSearchIconProps {
  className?: string;
}

/**
 * Animated ink-drawn thinking face facing right for the discover search bar.
 */
export const ThinkingFaceSearchIcon: React.FC<ThinkingFaceSearchIconProps> = ({
  className = 'w-9 h-9 sm:w-[40px] sm:h-[40px]',
}) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle
      cx="50"
      cy="50"
      r="46"
      fill="white"
      stroke="#09090B"
      strokeWidth="5"
    />
    <g className="rally-thinking-face">
      {/* Connected inner eyebrow flowing into the right-pointing nose */}
      <path
        className="rally-thinking-nose-brow"
        d="M29 37C33.5 27 44 26 48 33C52.5 41.5 57.5 53.5 62.5 65.5L47.5 67"
        stroke="#09090B"
        strokeWidth="4.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Independent outer eyebrow with independent lift, drop, and tilt */}
      <path
        className="rally-thinking-brow-outer"
        d="M53.5 30.5C59 25 66.5 27 70.5 34.5"
        stroke="#09090B"
        strokeWidth="4.8"
        strokeLinecap="round"
      />
      {/* Behind-bridge eye */}
      <circle
        className="rally-thinking-eye-back"
        cx="40.5"
        cy="43.5"
        r="4.7"
        fill="#09090B"
      />
      {/* Nose-side eye under the independent brow (most expressive motion) */}
      <circle
        className="rally-thinking-eye-front"
        cx="59.5"
        cy="41.5"
        r="4.5"
        fill="#09090B"
      />
    </g>
  </svg>
);
