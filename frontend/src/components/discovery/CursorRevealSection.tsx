import React, { createContext, useContext, useLayoutEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { runSwarmChoreography, type SwarmPhase } from '../swarm/swarmEngine';
import { SwarmCursorLayer, useInitialSwarmPhase } from '../swarm/SwarmReveal';

export type CursorRevealPhase = SwarmPhase;

const CursorSectionContext = createContext<CursorRevealPhase>('done');

export function useCursorRevealPhase(): CursorRevealPhase {
  return useContext(CursorSectionContext);
}

interface CursorRevealSectionProps {
  children: React.ReactNode;
  className?: string;
  /** When true on initial landing, shares the 6-cursor initial viewport pool with Sidebar + Hero. */
  joinInitialViewport?: boolean;
  /** Optional beat offset passed to `data-swarm-beat` when participating in initial viewport swarm. */
  initialBeat?: number;
  /** Host element tag; use `'div'` when wrapping a child that already renders `<section>`. */
  as?: 'section' | 'div';
}

/**
 * Orchestrates a calm <= 8-cursor macro-beat swarm once a meaningful portion of the card grid
 * is visible AND scrolling has settled cleanly (with a brief blank-canvas pause before cursors enter).
 */
export const CursorRevealSection: React.FC<CursorRevealSectionProps> = ({
  children,
  className = '',
  joinInitialViewport = false,
  initialBeat,
  as = 'section',
}) => {
  const initialPhase = useInitialSwarmPhase();
  // Lock initial-delegation mode per mount instance so joining stops once initial entry completes
  const [isInitialDelegated] = useState<boolean>(
    () => joinInitialViewport && initialPhase !== 'done'
  );

  const sectionRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const cursorRefs = useRef<Array<HTMLDivElement | null>>([]);
  const shouldReduceMotion = useReducedMotion();

  const [phase, setPhase] = useState<CursorRevealPhase>(() =>
    shouldReduceMotion ? 'done' : 'idle'
  );
  const completedRef = useRef(false);

  const effectivePhase: CursorRevealPhase = shouldReduceMotion
    ? 'done'
    : isInitialDelegated
      ? initialPhase
      : phase;

  useLayoutEffect(() => {
    if (shouldReduceMotion || isInitialDelegated || completedRef.current) return;

    const sectionEl = sectionRef.current;
    const overlayEl = overlayRef.current;
    if (!sectionEl || !overlayEl) return;

    let cancelled = false;
    const teardown = runSwarmChoreography({
      rootEl: sectionEl,
      overlayEl,
      cursorEls: cursorRefs.current,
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
  }, [isInitialDelegated, shouldReduceMotion]);

  const HostTag = as;

  return (
    <CursorSectionContext.Provider value={effectivePhase}>
      <HostTag
        ref={sectionRef}
        data-cursor-section
        data-cursor-phase={effectivePhase}
        {...(isInitialDelegated ? { 'data-initial-swarm': true } : { 'data-swarm-phase': effectivePhase })}
        {...(isInitialDelegated && initialBeat !== undefined ? { 'data-swarm-beat': initialBeat } : {})}
        className={`relative ${className}`}
      >
        {children}

        {!isInitialDelegated && effectivePhase !== 'done' && (
          <SwarmCursorLayer cursorRefs={cursorRefs} overlayRef={overlayRef} count={10} />
        )}
      </HostTag>
    </CursorSectionContext.Provider>
  );
};
