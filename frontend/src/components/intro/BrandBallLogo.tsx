import React, { createContext, useContext, useId } from 'react';
import { INTRO_COLORS } from './intro.constants';

const BrandLogoContext = createContext<boolean>(true);

export const BrandLogoProvider: React.FC<{
  introCompleted: boolean;
  children: React.ReactNode;
}> = ({ introCompleted, children }) => (
  <BrandLogoContext.Provider value={introCompleted}>
    {children}
  </BrandLogoContext.Provider>
);

export function useBrandLogoReady(): boolean {
  return useContext(BrandLogoContext);
}

interface BrandBallLogoProps {
  className?: string;
}

/**
 * Vector striped tennis ball mark matching PingPongBall's geometry and 3D sphere shading,
 * used as the permanent workspace brand logo after the intro ball lands in the sidebar slot.
 */
export const BrandBallLogo: React.FC<BrandBallLogoProps> = ({ className = 'w-[18px] h-[18px]' }) => {
  const uid = useId().replace(/:/g, '');
  const clipId = `${uid}-brand-ball-clip`;
  const shadeId = `${uid}-brand-ball-shade`;

  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      style={{ display: 'block', overflow: 'visible' }}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="50" cy="50" r="49" />
        </clipPath>
        <radialGradient id={shadeId} cx="32%" cy="28%" r="72%">
          <stop offset="0%" stopColor="rgba(255, 255, 255, 0.34)" />
          <stop offset="48%" stopColor="rgba(255, 255, 255, 0)" />
          <stop offset="85%" stopColor="rgba(0, 0, 0, 0.14)" />
          <stop offset="100%" stopColor="rgba(0, 0, 0, 0.28)" />
        </radialGradient>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        <circle cx="50" cy="50" r="50" fill={INTRO_COLORS.black} />
        <circle cx="50" cy="50" r="50" fill={`url(#${shadeId})`} />

        <path
          d="M 38 -4 C 38 34, 56 52, 104 54"
          fill="none"
          stroke={INTRO_COLORS.ballSeam}
          strokeWidth={6.5}
          strokeLinecap="round"
        />
        <path
          d="M -4 46 C 44 48, 62 66, 62 104"
          fill="none"
          stroke={INTRO_COLORS.ballSeam}
          strokeWidth={6.5}
          strokeLinecap="round"
        />

        <ellipse
          cx="34"
          cy="24"
          rx="17"
          ry="10"
          transform="rotate(-28 34 24)"
          fill="rgba(255, 255, 255, 0.24)"
        />
      </g>
    </svg>
  );
};

interface BrandBadgeMarkProps {
  sizeClass?: string;
  roundedClass?: string;
  ballClass?: string;
}

/**
 * Target slot rendered in Sidebar (expanded & collapsed) and mobile header. Displays the
 * static 'H' until the intro ball lands on it, then permanently renders BrandBallLogo.
 */
export const BrandBadgeMark: React.FC<BrandBadgeMarkProps> = ({
  sizeClass = 'w-6 h-6',
  roundedClass = 'rounded-[5px]',
  ballClass = 'w-[18px] h-[18px]',
}) => {
  const introCompleted = useBrandLogoReady();

  return (
    <div
      data-rally-brand-slot
      aria-hidden="true"
      className={`${sizeClass} ${roundedClass} bg-[#DECAFF] flex items-center justify-center flex-shrink-0 text-[#18181B] font-bold text-xs leading-none`}
    >
      {introCompleted ? (
        <BrandBallLogo className={ballClass} />
      ) : (
        <span data-brand-placeholder-h>H</span>
      )}
    </div>
  );
};
