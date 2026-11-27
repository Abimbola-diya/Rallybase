import React, { forwardRef, useId } from 'react';
import { BALL_SPECS, INTRO_COLORS } from './intro.constants';

interface PingPongBallProps {
  shadowRef?: React.Ref<HTMLDivElement>;
}

/**
 * Supersampled high-resolution (180x180 native) striped tennis ball.
 * Scales down to 20px during bounces for ultra-crisp anti-aliasing and scales
 * cleanly up to 1890px on the final screen smash with zero pixelation.
 * Inner [data-ball-fill] shifts color mid-air while keeping white stripes crisp.
 */
export const PingPongBall = forwardRef<HTMLDivElement, PingPongBallProps>(
  ({ shadowRef }, ref) => {
    const d = BALL_SPECS.diameter;
    const renderSize = BALL_SPECS.renderSize;
    const uid = useId().replace(/:/g, '');
    const clipId = `${uid}-tennis-clip`;
    const shadeId = `${uid}-tennis-shade`;
    const occId = `${uid}-tennis-occ`;

    return (
      <>
        {/* Elliptical floor shadow */}
        <div
          ref={shadowRef}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: d * 1.5,
            height: d * 0.35,
            borderRadius: '50%',
            backgroundColor: INTRO_COLORS.ballShadowColor,
            filter: 'blur(3.5px)',
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none',
            willChange: 'transform, opacity',
            zIndex: 38,
          }}
        />

        {/* Outer transform wrapper (no will-change so Chrome keeps vector SVG razor-sharp at every scale) */}
        <div
          ref={ref}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: renderSize,
            height: renderSize,
            marginLeft: -renderSize / 2,
            marginTop: -renderSize / 2,
            transformOrigin: 'center center',
            pointerEvents: 'none',
            zIndex: 40,
          }}
        >
          {/* Inner squash & stretch wrapper (decoupled from position/smash scale) */}
          <div
            data-ball-body
            style={{
              width: '100%',
              height: '100%',
              transformOrigin: 'center center',
            }}
          >
            <svg
              viewBox="0 0 100 100"
              width="100%"
              height="100%"
              style={{ display: 'block', overflow: 'visible' }}
            >
              <defs>
                <clipPath id={clipId}>
                  <circle cx="50" cy="50" r="49" />
                </clipPath>

                {/* Universal 3D spherical lighting overlay (works over Pink, Black, or Purple) */}
                <radialGradient id={shadeId} cx="32%" cy="28%" r="72%">
                  <stop offset="0%" stopColor="rgba(255, 255, 255, 0.34)" />
                  <stop offset="48%" stopColor="rgba(255, 255, 255, 0)" />
                  <stop offset="85%" stopColor="rgba(0, 0, 0, 0.14)" />
                  <stop offset="100%" stopColor="rgba(0, 0, 0, 0.28)" />
                </radialGradient>

                {/* 3D emergence contact shadow on left hemisphere when splitting out */}
                <linearGradient id={occId} x1="0%" y1="50%" x2="100%" y2="50%">
                  <stop offset="0%" stopColor="rgba(9, 3, 25, 0.65)" />
                  <stop offset="45%" stopColor="rgba(9, 3, 25, 0.25)" />
                  <stop offset="100%" stopColor="rgba(9, 3, 25, 0)" />
                </linearGradient>
              </defs>

              <g clipPath={`url(#${clipId})`}>
                {/* Dynamic color base (GSAP tweens fill before each impact) */}
                <circle
                  data-ball-fill
                  cx="50"
                  cy="50"
                  r="50"
                  fill={INTRO_COLORS.ballCore}
                />

                {/* 3D spherical lighting */}
                <circle cx="50" cy="50" r="50" fill={`url(#${shadeId})`} />

                {/* Spinning white tennis stripes */}
                <g data-ball-seams style={{ transformOrigin: '50px 50px' }}>
                  {/* Subtle dark edge outline for crisp contrast against light backgrounds */}
                  <path
                    d="M 38 -4 C 38 34, 56 52, 104 54"
                    fill="none"
                    stroke="#090319"
                    strokeOpacity={0.22}
                    strokeWidth={8.5}
                    strokeLinecap="round"
                  />
                  <path
                    d="M -4 46 C 44 48, 62 66, 62 104"
                    fill="none"
                    stroke="#090319"
                    strokeOpacity={0.22}
                    strokeWidth={8.5}
                    strokeLinecap="round"
                  />

                  {/* Crisp white stripes */}
                  <path
                    d="M 38 -4 C 38 34, 56 52, 104 54"
                    fill="none"
                    stroke={INTRO_COLORS.ballSeam}
                    strokeWidth={5.8}
                    strokeLinecap="round"
                  />
                  <path
                    d="M -4 46 C 44 48, 62 66, 62 104"
                    fill="none"
                    stroke={INTRO_COLORS.ballSeam}
                    strokeWidth={5.8}
                    strokeLinecap="round"
                  />
                </g>

                {/* Fixed overhead sheen */}
                <ellipse
                  cx="34"
                  cy="24"
                  rx="17"
                  ry="10"
                  transform="rotate(-28 34 24)"
                  fill="rgba(255, 255, 255, 0.24)"
                />

                {/* 3D contact occlusion shadow (active only during mitosis emergence) */}
                <circle
                  data-ball-occlusion
                  cx="50"
                  cy="50"
                  r="50"
                  fill={`url(#${occId})`}
                  opacity={0}
                />
              </g>

              {/* Hairline outer perimeter ring so white stripes stay defined against white canvas */}
              <circle
                cx="50"
                cy="50"
                r="49"
                fill="none"
                stroke="#090319"
                strokeOpacity={0.14}
                strokeWidth={1.6}
              />
            </svg>
          </div>
        </div>
      </>
    );
  }
);

PingPongBall.displayName = 'PingPongBall';
