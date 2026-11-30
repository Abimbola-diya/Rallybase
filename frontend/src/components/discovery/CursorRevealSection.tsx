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
}

/**
 * Orchestrates a calm <= 6-cursor macro-beat swarm once a meaningful portion of the card grid
 * is visible AND scrolling has settled cleanly (with a brief blank-canvas pause before cursors enter).
 */
export const CursorRevealSection: React.FC<CursorRevealSectionProps> = ({
  children,
  className = '',
  joinInitialViewport = false,
  initialBeat,
}) => {
  const initialPhase = useInitialSwarmPhase();
  // Lock initial-delegation mode per mount instance so joining stops once initial entry completes
  const [isInitialDelegated] = useState<boolean>(
    () => joinInitialViewport && initialPhase !== 'done'
  );

  const sectionRef = useRef<HTMLElement>(null);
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

    const gridTarget = sectionEl.querySelector<HTMLElement>('[data-cursor-grid]') ?? sectionEl;
    let cancelled = false;
    let hasTriggered = false;
    let settleTimer: ReturnType<typeof setTimeout> | null = null;
    let teardown: (() => void) | null = null;
    let observer: IntersectionObserver | null = null;

    const isGridMeaningfullyVisible = (): boolean => {
      const vh = window.innerHeight || 800;
      const r = gridTarget.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return false;

      const visiblePx = Math.min(r.bottom, vh) - Math.max(r.top, 0);
      const nearPageBottom = vh + window.scrollY >= document.documentElement.scrollHeight - 28;
      if (nearPageBottom && visiblePx >= 80) return true;

      // Require cards to be clearly inside the viewport rather than merely peeking at the bottom edge
      const minRequiredPx = Math.min(r.height * 0.52, 230);
      return visiblePx >= minRequiredPx && r.top < vh * 0.68;
    };

    const triggerBuild = () => {
      if (hasTriggered || completedRef.current || cancelled) return;
      hasTriggered = true;
      if (settleTimer) {
        clearTimeout(settleTimer);
        settleTimer = null;
      }
      observer?.disconnect();
      window.removeEventListener('scroll', handleScrollSettle);

      teardown = runSwarmChoreography({
        rootEl: sectionEl,
        overlayEl,
        cursorEls: cursorRefs.current,
        beatStep: 0.28,
        // Extra pause on the blank canvas after scroll settles before the first cursor fades in
        startDelay: 0.28,
        maxCursors: 6,
        onComplete: () => {
          if (!cancelled) {
            completedRef.current = true;
            setPhase('done');
          }
        },
      });

      setPhase('animating');
    };

    const scheduleCheck = () => {
      if (hasTriggered || completedRef.current || cancelled) return;
      if (settleTimer) clearTimeout(settleTimer);
      settleTimer = setTimeout(() => {
        if (!hasTriggered && !completedRef.current && !cancelled && isGridMeaningfullyVisible()) {
          triggerBuild();
        }
      }, 220);
    };

    const handleScrollSettle = () => {
      if (hasTriggered || completedRef.current || cancelled) return;
      if (settleTimer) clearTimeout(settleTimer);
      scheduleCheck();
    };

    observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          scheduleCheck();
        }
      },
      { threshold: [0.05, 0.25, 0.45] }
    );

    observer.observe(gridTarget);
    window.addEventListener('scroll', handleScrollSettle, { passive: true });
    if (isGridMeaningfullyVisible()) {
      scheduleCheck();
    }

    return () => {
      cancelled = true;
      if (settleTimer) clearTimeout(settleTimer);
      observer?.disconnect();
      window.removeEventListener('scroll', handleScrollSettle);
      teardown?.();
    };
  }, [isInitialDelegated, shouldReduceMotion]);

  return (
    <CursorSectionContext.Provider value={effectivePhase}>
      <section
        ref={sectionRef}
        data-cursor-section
        data-cursor-phase={effectivePhase}
        {...(isInitialDelegated ? { 'data-initial-swarm': true } : { 'data-swarm-phase': effectivePhase })}
        {...(isInitialDelegated && initialBeat !== undefined ? { 'data-swarm-beat': initialBeat } : {})}
        className={`relative ${className}`}
      >
        {children}

        {!isInitialDelegated && effectivePhase !== 'done' && (
          <SwarmCursorLayer cursorRefs={cursorRefs} overlayRef={overlayRef} count={6} />
        )}
      </section>
    </CursorSectionContext.Provider>
  );
};
