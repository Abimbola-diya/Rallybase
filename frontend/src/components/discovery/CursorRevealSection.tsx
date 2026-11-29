import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from 'framer-motion';
import { useBrandLogoReady } from '../intro/BrandBallLogo';

const CURSOR_PALETTE = [
  { fill: '#6B35EC', stroke: '#FFFFFF' }, // Rally Purple
  { fill: '#FF2E93', stroke: '#FFFFFF' }, // Rally Pink
  { fill: '#FFC501', stroke: '#090319' }, // Chowdeck Yellow
] as const;

export type CursorRevealPhase = 'idle' | 'animating' | 'done';

const CursorSectionContext = createContext<CursorRevealPhase>('done');

export function useCursorRevealPhase(): CursorRevealPhase {
  return useContext(CursorSectionContext);
}

interface CursorRevealSectionProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Wraps a Discover section so when it scrolls into view (after the intro finishes),
 * Rally-branded multiplayer cursors sketch each card's marquee bounding frame and
 * sequentially swap skeleton wireframes for real UI in pixel-synced lockstep.
 */
export const CursorRevealSection: React.FC<CursorRevealSectionProps> = ({
  children,
  className = '',
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const cursorRefs = useRef<Array<HTMLDivElement | null>>([null, null, null]);
  const introCompleted = useBrandLogoReady();
  const shouldReduceMotion = useReducedMotion();

  const [phase, setPhase] = useState<CursorRevealPhase>('idle');
  const effectivePhase: CursorRevealPhase = shouldReduceMotion ? 'done' : phase;
  const hasTriggeredRef = useRef(false);

  useEffect(() => {
    if (shouldReduceMotion || !introCompleted || hasTriggeredRef.current) return;

    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    let cancelled = false;
    let rafId = 0;
    let gsapCtx: gsap.Context | null = null;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry || !entry.isIntersecting || hasTriggeredRef.current) return;

        hasTriggeredRef.current = true;
        observer.disconnect();
        setPhase('animating');

        rafId = requestAnimationFrame(() => {
          if (cancelled) return;
          const sec = sectionRef.current;
          if (!sec) return;

          const cards = Array.from(sec.querySelectorAll<HTMLElement>('[data-cursor-card]'));
          const headerEl = sec.querySelector<HTMLElement>('[data-cursor-header]');
          const secRect = sec.getBoundingClientRect();

          if (!cards.length) {
            setPhase('done');
            return;
          }

          gsapCtx = gsap.context(() => {
            const tl = gsap.timeline({
              onComplete: () => {
                if (!cancelled) setPhase('done');
              },
            });

            if (headerEl) {
              tl.fromTo(
                headerEl,
                { opacity: 0.4, y: 8 },
                { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' },
                0
              );
            }

            cards.forEach((card, idx) => {
              const cursorNode = idx < 3 ? cursorRefs.current[idx] : null;
              const marquee = card.querySelector<HTMLElement>('[data-cursor-marquee]');
              const wfLayer = card.querySelector<HTMLElement>('[data-cursor-wireframe]');
              const wfTop = card.querySelector<HTMLElement>('[data-wf-top]');
              const wfWell = card.querySelector<HTMLElement>('[data-wf-well]');
              const wfCta = card.querySelector<HTMLElement>('[data-wf-cta]');
              const titleTarget = card.querySelector<HTMLElement>('[data-cursor-title]');
              const wellTarget = card.querySelector<HTMLElement>('[data-cursor-well]');
              const ctaTarget = card.querySelector<HTMLElement>('[data-cursor-cta]');

              const cardRect = card.getBoundingClientRect();
              const cardX = cardRect.left - secRect.left;
              const cardY = cardRect.top - secRect.top;
              const cardW = cardRect.width;
              const cardH = cardRect.height;

              const row = Math.floor(idx / 3);
              const col = idx % 3;
              const baseT = row * 0.18 + col * 0.09;

              const startX = cardX + Math.min(24, cardW * 0.12);
              const startY = cardY + Math.min(24, cardH * 0.1);
              const cornerX = cardX + cardW - 2;
              const cornerY = cardY + cardH - 2;

              const titleRect = titleTarget?.getBoundingClientRect();
              const titleX = titleRect
                ? titleRect.left - secRect.left + Math.min(54, titleRect.width * 0.35)
                : cardX + cardW * 0.38;
              const titleY = titleRect
                ? titleRect.top - secRect.top + titleRect.height * 0.45
                : cardY + cardH * 0.5;

              const wellRect = wellTarget?.getBoundingClientRect();
              const wellX = wellRect
                ? wellRect.left - secRect.left + wellRect.width * 0.45
                : cardX + cardW * 0.45;
              const wellY = wellRect
                ? wellRect.top - secRect.top + wellRect.height * 0.5
                : cardY + cardH * 0.68;

              const ctaRect = ctaTarget?.getBoundingClientRect();
              const ctaX = ctaRect
                ? ctaRect.left - secRect.left + ctaRect.width * 0.55
                : cardX + cardW * 0.78;
              const ctaY = ctaRect
                ? ctaRect.top - secRect.top + ctaRect.height * 0.48
                : cardY + cardH * 0.88;

              const drawDur = 0.34;
              if (marquee) {
                tl.set(marquee, { opacity: 1, scaleX: 0.12, scaleY: 0.12 }, baseT);
                tl.to(
                  marquee,
                  {
                    scaleX: 1,
                    scaleY: 1,
                    duration: drawDur,
                    ease: 'power2.out',
                  },
                  baseT
                );
              }

              if (cursorNode) {
                tl.set(
                  cursorNode,
                  { x: startX, y: startY, opacity: 0, scale: 0.72 },
                  baseT
                );
                tl.to(
                  cursorNode,
                  { opacity: 1, scale: 1, duration: 0.1, ease: 'power2.out' },
                  baseT
                );
                tl.to(
                  cursorNode,
                  {
                    x: cornerX,
                    y: cornerY,
                    duration: drawDur,
                    ease: 'power2.out',
                  },
                  baseT
                );
              }

              const titleArriveT = baseT + drawDur + 0.17;
              if (cursorNode) {
                tl.to(
                  cursorNode,
                  {
                    x: titleX,
                    y: titleY,
                    duration: 0.17,
                    ease: 'power2.inOut',
                  },
                  baseT + drawDur
                );
              }
              if (wfTop) {
                tl.to(
                  wfTop,
                  { opacity: 0, duration: 0.15, ease: 'power1.out' },
                  titleArriveT
                );
              }

              const wellArriveT = titleArriveT + 0.16;
              if (cursorNode) {
                tl.to(
                  cursorNode,
                  {
                    x: wellX,
                    y: wellY,
                    duration: 0.16,
                    ease: 'power2.inOut',
                  },
                  titleArriveT
                );
              }
              if (wfWell) {
                tl.to(
                  wfWell,
                  { opacity: 0, duration: 0.14, ease: 'power1.out' },
                  wellArriveT
                );
              }

              const ctaArriveT = wellArriveT + 0.17;
              if (cursorNode) {
                tl.to(
                  cursorNode,
                  {
                    x: ctaX,
                    y: ctaY,
                    duration: 0.17,
                    ease: 'power2.inOut',
                  },
                  wellArriveT
                );
                tl.to(
                  cursorNode,
                  { scale: 0.84, duration: 0.055, ease: 'power2.out' },
                  ctaArriveT
                );
                tl.to(
                  cursorNode,
                  { scale: 1, duration: 0.08, ease: 'power2.out' },
                  ctaArriveT + 0.055
                );
                tl.to(
                  cursorNode,
                  {
                    x: ctaX + 18,
                    y: ctaY + 14,
                    opacity: 0,
                    scale: 0.85,
                    duration: 0.2,
                    ease: 'power2.in',
                  },
                  ctaArriveT + 0.14
                );
              }

              if (wfCta) {
                tl.to(
                  wfCta,
                  { opacity: 0, duration: 0.14, ease: 'power1.out' },
                  ctaArriveT
                );
              }
              if (wfLayer) {
                tl.to(
                  wfLayer,
                  { opacity: 0, duration: 0.16, ease: 'power1.out' },
                  ctaArriveT + 0.04
                );
              }
              if (marquee) {
                tl.to(
                  marquee,
                  { opacity: 0, duration: 0.18, ease: 'power1.out' },
                  ctaArriveT + 0.05
                );
              }
            });
          }, sectionEl);
        });
      },
      { threshold: 0.04, rootMargin: '0px 0px -20px 0px' }
    );

    observer.observe(sectionEl);
    return () => {
      cancelled = true;
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
      gsapCtx?.revert();
    };
  }, [introCompleted, shouldReduceMotion]);

  return (
    <CursorSectionContext.Provider value={effectivePhase}>
      <section
        ref={sectionRef}
        data-cursor-section
        data-cursor-phase={effectivePhase}
        className={`relative ${className}`}
      >
        {children}

        {/* Multiplayer SVG Cursors Layer (active only while section is being drawn) */}
        {effectivePhase !== 'done' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30"
          >
            {CURSOR_PALETTE.map((cursor, index) => (
              <div
                key={cursor.fill}
                ref={(el) => {
                  cursorRefs.current[index] = el;
                }}
                style={{ opacity: 0, transformOrigin: 'top left' }}
                className="absolute top-0 left-0 will-change-transform"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="drop-shadow-[0_2px_4px_rgba(9,3,25,0.22)]"
                >
                  <path
                    d="M4 3L19.5 11.2L12.6 13.4L10.2 20.5L4 3Z"
                    fill={cursor.fill}
                    stroke={cursor.stroke}
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            ))}
          </div>
        )}
      </section>
    </CursorSectionContext.Provider>
  );
};
