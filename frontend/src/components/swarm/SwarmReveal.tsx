import React, { createContext, useContext, useLayoutEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { SWARM_CURSOR_PALETTE, type SwarmPhase, runSwarmChoreography } from './swarmEngine';

const InitialSwarmPhaseContext = createContext<SwarmPhase>('done');

export function useInitialSwarmPhase(): SwarmPhase {
  return useContext(InitialSwarmPhaseContext);
}

export const SwarmCursorLayer: React.FC<{
  cursorRefs: React.MutableRefObject<Array<HTMLDivElement | null>>;
  overlayRef: React.MutableRefObject<HTMLDivElement | null>;
  count?: number;
}> = ({ cursorRefs, overlayRef, count = 10 }) => {
  const palette = SWARM_CURSOR_PALETTE.slice(0, count);

  return (
    <div
      aria-hidden="true"
      style={{ margin: 0 }}
      className="pointer-events-none absolute inset-0 z-30 overflow-visible !m-0"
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
            width="18.4"
            height="18.4"
            viewBox="0 0 20 20"
            fill="none"
            className="drop-shadow-[0_1.5px_2px_rgba(9,3,25,0.22)]"
          >
            <path
              d="M1.2 1.2L17.2 8.8L10.2 11.1L7.8 18.4L1.2 1.2Z"
              fill={cursor.fill}
              stroke={cursor.stroke}
              strokeWidth="1.35"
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
  /** Defer starting until route redirects/content mounts (e.g. skip `/` pre-redirect frame). */
  ready?: boolean;
  className?: string;
}

/**
 * Coordinates one unified 8-cursor pool across the entire initial viewport
 * (Sidebar + Hero + Tabs + first above-the-fold Section) so cursors move continuously
 * without crowding or conflicting timelines.
 */
export const ChromeSwarmContainer: React.FC<ChromeSwarmContainerProps> = ({
  children,
  scopeSelector,
  ready = true,
  className = '',
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const cursorRefs = useRef<Array<HTMLDivElement | null>>([]);
  const shouldReduceMotion = useReducedMotion();
  const [phase, setPhase] = useState<SwarmPhase>(() => (shouldReduceMotion ? 'done' : 'idle'));
  const completedRef = useRef(false);
  const effectivePhase: SwarmPhase = shouldReduceMotion ? 'done' : phase;

  useLayoutEffect(() => {
    if (!ready || shouldReduceMotion || completedRef.current) return;
    const rootEl = rootRef.current;
    const overlayEl = overlayRef.current;
    if (!rootEl || !overlayEl) return;

    const scopes = Array.from(rootEl.querySelectorAll<HTMLElement>(scopeSelector));
    if (scopes.length === 0) {
      completedRef.current = true;
      setPhase('done');
      return;
    }

    let cancelled = false;
    const teardown = runSwarmChoreography({
      rootEl,
      overlayEl,
      cursorEls: cursorRefs.current,
      scopeRoots: scopes,
      beatStep: 0.28,
      startDelay: 0.14,
      maxCursors: 10,
      onComplete: () => {
        if (!cancelled) {
          completedRef.current = true;
          setPhase('done');
        }
      },
    });

    setPhase('animating');

    return () => {
      cancelled = true;
      teardown();
    };
  }, [ready, shouldReduceMotion, scopeSelector]);

  return (
    <InitialSwarmPhaseContext.Provider value={effectivePhase}>
      <div
        id="app-shell-root"
        ref={rootRef}
        data-swarm-phase={effectivePhase}
        className={`relative overflow-x-clip ${className}`}
      >
        {children}
        {effectivePhase !== 'done' && (
          <SwarmCursorLayer cursorRefs={cursorRefs} overlayRef={overlayRef} count={10} />
        )}
      </div>
    </InitialSwarmPhaseContext.Provider>
  );
};
