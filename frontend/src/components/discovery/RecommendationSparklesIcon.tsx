import React from 'react';

/**
 * Parameterized sparkle emblem beside "Edit your recommendations".
 */
export const RecommendationSparklesIcon: React.FC<{
  className?: string;
  color?: string;
}> = ({ className = 'w-4 h-4', color = '#0A62C5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M11 3.25C11.35 3.25 11.66 3.48 11.75 3.82L13.15 8.93C13.31 9.52 13.78 9.99 14.37 10.15L19.48 11.55C19.82 11.64 20.05 11.95 20.05 12.3C20.05 12.65 19.82 12.96 19.48 13.05L14.37 14.45C13.78 14.61 13.31 15.08 13.15 15.67L11.75 20.78C11.66 21.12 11.35 21.35 11 21.35C10.65 21.35 10.34 21.12 10.25 20.78L8.85 15.67C8.69 15.08 8.22 14.61 7.63 14.45L2.52 13.05C2.18 12.96 1.95 12.65 1.95 12.3C1.95 11.95 2.18 11.64 2.52 11.55L7.63 10.15C8.22 9.99 8.69 9.52 8.85 8.93L10.25 3.82C10.34 3.48 10.65 3.25 11 3.25Z"
      stroke={color}
      strokeWidth={2.25}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M19.25 3.25V7.25M21.25 5.25H17.25"
      stroke={color}
      strokeWidth={2.25}
      strokeLinecap="round"
    />
    <path
      d="M4.25 16.5V19.7M5.85 18.1H2.65"
      stroke={color}
      strokeWidth={2.4}
      strokeLinecap="round"
    />
  </svg>
);
