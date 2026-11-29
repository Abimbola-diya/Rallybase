import React, { useLayoutEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { SWARM_CURSOR_PALETTE, type SwarmPhase, runSwarmChoreography } from './swarmEngine';

export const SwarmCursorLayer: React.FC<{
  cursorRefs: React.MutableRefObject<Array<HTMLDivElement | null>>;
  overlayRef: React.MutableRefObject<HTMLDivElement | null>;
  count?: number;
}> = ({ cursorRefs, overlayRef, count = 10 }) => {
  const palette = SWARM_CURSOR_PALETTE.slice(0, count);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 overflow-visible"
    >
      <div ref={overlayRef} className="pointer-events-none absolute inset-0" />
      {palette.map((cursor, index) => (
        <div
          key={`${cursor.fill}-${index}`}
          ref={(el) => {
            cursorRefs.current[index] = el;
          }}
          style={{ opacity: 0, transformOrigin: 'top left' }}
          className="absolute top-0 left-0 will-change-transform"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 18 18"
            fill="none"
            className="drop-shadow-[0_1px_1.5px_rgba(9,3,25,0.18)]"
          >
            <path
              d="M2.5 2L14.5 8.5L9.2 10.2L7.3 15.5L2.5 2Z"
              fill={cursor.fill}
              stroke={cursor.stroke}
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      ))}
    </div>
  );
};

interface ChromeSwarmContainerProps {
  children: React.ReactNode;
  scopeSelector: string;
  className?: string;
}

/**
 * Orchestrates the initial multiplayer swarm across Sidebar and responsive Chrome immediately
 * on first mount while strictly ignoring `<main>` route content.
 */
export const ChromeSwarmContainer: React.FC<ChromeSwarmContainerProps> = ({
  children,
  scopeSelector,
  className = '',
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const cursorRefs = useRef<Array<HTMLDivElement | null>>([]);
  const shouldReduceMotion = useReducedMotion();
  const [phase, setPhase] = useState<SwarmPhase>(() => (shouldReduceMotion ? 'done' : 'idle'));
  const hasPlayedRef = useRef(false);
  const effectivePhase: SwarmPhase = shouldReduceMotion ? 'done' : phase;

  useLayoutEffect(() => {
    if (shouldReduceMotion || hasPlayedRef.current) return;
    const rootEl = rootRef.current;
    const overlayEl = overlayRef.current;
    if (!rootEl || !overlayEl) return;

    hasPlayedRef.current = true;
    const scopes = Array.from(rootEl.querySelectorAll<HTMLElement>(scopeSelector));
    if (scopes.length === 0) {
      setPhase('done');
      return;
    }

    let cancelled = false;
    const teardown = runSwarmChoreography({
      rootEl,
      overlayEl,
      cursorEls: cursorRefs.current,
      scopeRoots: scopes,
      wavePace: 0.036,
      maxCursors: 12,
      onComplete: () => {
        if (!cancelled) setPhase('done');
      },
    });

    setPhase('animating');

    return () => {
      cancelled = true;
      teardown();
    };
  }, [shouldReduceMotion, scopeSelector]);

  return (
    <div
      id="app-shell-root"
      ref={rootRef}
      data-swarm-phase={effectivePhase}
      className={`relative ${className}`}
    >
      {children}
      {effectivePhase !== 'done' && (
        <SwarmCursorLayer cursorRefs={cursorRefs} overlayRef={overlayRef} count={12} />
      )}
    </div>
  );
};
