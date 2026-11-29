import React, { createContext, useContext, useLayoutEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { runSwarmChoreography, type SwarmPhase } from '../swarm/swarmEngine';
import { SwarmCursorLayer } from '../swarm/SwarmReveal';

export type CursorRevealPhase = SwarmPhase;

const CursorSectionContext = createContext<CursorRevealPhase>('done');

export function useCursorRevealPhase(): CursorRevealPhase {
  return useContext(CursorSectionContext);
}

interface CursorRevealSectionProps {
  children: React.ReactNode;
  className?: string;
  /** Play immediately on mount (used for above-the-fold Hero & tabs); defaults to viewport intersection trigger. */
  eager?: boolean;
}

/**
 * Orchestrates a compact multiplayer cursor swarm inside a section on initial mount (`eager`)
 * or as the section enters the visible viewport while scrolling.
 */
export const CursorRevealSection: React.FC<CursorRevealSectionProps> = ({
  children,
  className = '',
  eager = false,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const cursorRefs = useRef<Array<HTMLDivElement | null>>([]);
  const shouldReduceMotion = useReducedMotion();

  const [phase, setPhase] = useState<CursorRevealPhase>('idle');
  const effectivePhase: CursorRevealPhase = shouldReduceMotion ? 'done' : phase;
  const completedRef = useRef(false);

  useLayoutEffect(() => {
    if (shouldReduceMotion || completedRef.current) return;

    const sectionEl = sectionRef.current;
    const overlayEl = overlayRef.current;
    if (!sectionEl || !overlayEl) return;

    let cancelled = false;
    let hasTriggered = false;
    let teardown: (() => void) | null = null;
    let observer: IntersectionObserver | null = null;

    const triggerBuild = () => {
      if (hasTriggered || completedRef.current || cancelled) return;
      hasTriggered = true;
      observer?.disconnect();
      window.removeEventListener('scroll', handleScrollFallback);

      teardown = runSwarmChoreography({
        rootEl: sectionEl,
        overlayEl,
        cursorEls: cursorRefs.current,
        wavePace: eager ? 0.065 : 0.056,
        startDelay: eager ? 0.14 : 0.04,
        maxCursors: 12,
        onComplete: () => {
          if (!cancelled) {
            completedRef.current = true;
            setPhase('done');
          }
        },
      });

      setPhase('animating');
    };

    const handleScrollFallback = () => {
      if (hasTriggered || completedRef.current || cancelled) return;
      const rect = sectionEl.getBoundingClientRect();
      const nearPageBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 28;
      if (nearPageBottom && rect.top < window.innerHeight && rect.bottom > 0) {
        triggerBuild();
      }
    };

    if (eager) {
      triggerBuild();
      return () => {
        cancelled = true;
        teardown?.();
      };
    }

    const insetBottom = Math.min(100, Math.round(window.innerHeight * 0.14));
    observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          triggerBuild();
        }
      },
      { threshold: 0.02, rootMargin: `0px 0px -${insetBottom}px 0px` }
    );

    observer.observe(sectionEl);
    window.addEventListener('scroll', handleScrollFallback, { passive: true });
    handleScrollFallback();

    return () => {
      cancelled = true;
      observer?.disconnect();
      window.removeEventListener('scroll', handleScrollFallback);
      teardown?.();
    };
  }, [eager, shouldReduceMotion]);

  return (
    <CursorSectionContext.Provider value={effectivePhase}>
      <section
        ref={sectionRef}
        data-cursor-section
        data-cursor-phase={effectivePhase}
        data-swarm-phase={effectivePhase}
        className={`relative ${className}`}
      >
        {children}

        {effectivePhase !== 'done' && (
          <SwarmCursorLayer cursorRefs={cursorRefs} overlayRef={overlayRef} count={12} />
        )}
      </section>
    </CursorSectionContext.Provider>
  );
};
