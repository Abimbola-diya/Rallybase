import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from 'framer-motion';
import { useBrandLogoReady } from '../intro/BrandBallLogo';

const CURSOR_PALETTE = [
  { fill: '#6B35EC', stroke: '#FFFFFF' }, // 0: Outer box builder
  { fill: '#FF2E93', stroke: '#FFFFFF' }, // 1: Picture box builder
  { fill: '#FFC501', stroke: '#090319' }, // 2: Lettering builder
  { fill: '#090319', stroke: '#FFFFFF' }, // 3: Well & CTA finisher
  { fill: '#3B82F6', stroke: '#FFFFFF' }, // 4: Secondary outer box builder
  { fill: '#10B981', stroke: '#FFFFFF' }, // 5: Secondary picture / finisher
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
 * Wraps a Discover section so when its card grid enters the visible viewport (after the intro
 * finishes), adaptive multiplayer cursors (2 on the header row, 4-6 specialized cursors across
 * outer boxes, inner picture boxes, lettering, and CTAs) assemble the section pixel-for-pixel.
 */
export const CursorRevealSection: React.FC<CursorRevealSectionProps> = ({
  children,
  className = '',
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const cursorRefs = useRef<Array<HTMLDivElement | null>>([
    null,
    null,
    null,
    null,
    null,
    null,
  ]);
  const introCompleted = useBrandLogoReady();
  const shouldReduceMotion = useReducedMotion();

  const [phase, setPhase] = useState<CursorRevealPhase>('idle');
  const effectivePhase: CursorRevealPhase = shouldReduceMotion ? 'done' : phase;
  const hasTriggeredRef = useRef(false);

  useEffect(() => {
    if (shouldReduceMotion || !introCompleted || hasTriggeredRef.current) return;

    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const gridTarget = sectionEl.querySelector<HTMLElement>('[data-cursor-grid]') ?? sectionEl;
    let cancelled = false;
    let rafId = 0;
    let gsapCtx: gsap.Context | null = null;
    let observer: IntersectionObserver | null = null;

    const triggerBuild = () => {
      if (hasTriggeredRef.current || cancelled) return;
      hasTriggeredRef.current = true;
      observer?.disconnect();
      window.removeEventListener('scroll', handleBottomFallback);
      setPhase('animating');

      rafId = requestAnimationFrame(() => {
        if (cancelled) return;
        const sec = sectionRef.current;
        if (!sec) return;

        const cards = Array.from(sec.querySelectorAll<HTMLElement>('[data-cursor-card]'));
        const headerTitleEl = sec.querySelector<HTMLElement>('[data-cursor-header-title]');
        const headerActionEl = sec.querySelector<HTMLElement>('[data-cursor-header-action]');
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

          const lastActiveAt: Record<number, { x: number; y: number; endT: number }> = {};
          const trackCursorEnd = (idx: number, x: number, y: number, endT: number) => {
            lastActiveAt[idx] = { x, y, endT };
          };

          // ── SECTION HEADER: 2 specialized cursors (Title + Action Button) ──
          if (headerTitleEl) {
            const hRect = headerTitleEl.getBoundingClientRect();
            const hx = hRect.left - secRect.left;
            const hy = hRect.top - secRect.top;
            const hEndX = hx + Math.min(220, hRect.width * 0.6);
            const hEndY = hy + hRect.height * 0.45;
            const cTitle = cursorRefs.current[0];

            tl.fromTo(
              headerTitleEl,
              { opacity: 0.25, y: 6 },
              { opacity: 1, y: 0, duration: 0.22, ease: 'power2.out' },
              0.04
            );
            if (cTitle) {
              tl.set(cTitle, { x: hx, y: hy, opacity: 0, scale: 0.78 }, 0);
              tl.to(cTitle, { opacity: 1, scale: 1, duration: 0.08, ease: 'power2.out' }, 0);
              tl.to(cTitle, { x: hEndX, y: hEndY, duration: 0.18, ease: 'power2.out' }, 0);
              trackCursorEnd(0, hEndX, hEndY, 0.18);
            }
          }

          if (headerActionEl) {
            const aRect = headerActionEl.getBoundingClientRect();
            const ax = aRect.left - secRect.left;
            const ay = aRect.top - secRect.top;
            const aMidX = ax + aRect.width * 0.52;
            const aMidY = ay + aRect.height * 0.5;
            const cAction = cursorRefs.current[2];

            tl.fromTo(
              headerActionEl,
              { opacity: 0.25, y: 4 },
              { opacity: 1, y: 0, duration: 0.2, ease: 'power2.out' },
              0.06
            );
            if (cAction) {
              tl.set(cAction, { x: ax, y: ay, opacity: 0, scale: 0.78 }, 0.02);
              tl.to(cAction, { opacity: 1, scale: 1, duration: 0.08, ease: 'power2.out' }, 0.02);
              tl.to(cAction, { x: aMidX, y: aMidY, duration: 0.16, ease: 'power2.out' }, 0.02);
              tl.to(cAction, { scale: 0.86, duration: 0.04, ease: 'power2.out' }, 0.18);
              tl.to(cAction, { scale: 1, duration: 0.05, ease: 'power2.out' }, 0.22);
              trackCursorEnd(2, aMidX, aMidY, 0.27);
            }
          }

          // Move a cursor to exact (startX, startY): fade in there on first use, or glide smoothly on reuse
          const positionCursorAtOrigin = (
            cursorIdx: number,
            originX: number,
            originY: number,
            readyByT: number
          ) => {
            const el = cursorRefs.current[cursorIdx];
            if (!el) return null;
            const prev = lastActiveAt[cursorIdx];
            if (!prev) {
              const enterT = Math.max(0, readyByT - 0.06);
              tl.set(el, { x: originX, y: originY, opacity: 0, scale: 0.78 }, enterT);
              tl.to(el, { opacity: 1, scale: 1, duration: 0.08, ease: 'power2.out' }, enterT);
            } else {
              const glideStart = Math.max(prev.endT, readyByT - 0.18);
              const glideDur = Math.max(0.08, readyByT - glideStart);
              tl.to(
                el,
                { x: originX, y: originY, duration: glideDur, ease: 'power2.inOut' },
                glideStart
              );
            }
            return el;
          };

          // ── CARDS: Multi-cursor teamwork inside every visible card ─────────
          // Role index tuple per card: [boxCursor, pictureCursor, letteringCursor, wellCtaCursor]
          const cardCursorAssignments: Array<[number, number, number, number]> = [
            [0, 1, 2, 3], // Card 0 (starts right after header)
            [4, 5, 2, 3], // Card 1 (c4/c5 handle boxes while c2/c3 glide from Card 0)
            [0, 1, 4, 5], // Card 2 (reuses c0/c1 & c4/c5 cleanly once Cards 0 & 1 finish)
          ];

          const cardBaseTimes = [0.28, 0.74, 1.18];

          cards.forEach((card, idx) => {
            const marquee = card.querySelector<HTMLElement>('[data-cursor-marquee]');
            const bannerMarquee = card.querySelector<HTMLElement>('[data-cursor-banner-marquee]');
            const wfLayer = card.querySelector<HTMLElement>('[data-cursor-wireframe]');
            const wfBanner = card.querySelector<HTMLElement>('[data-wf-banner]');
            const wfLettering = card.querySelector<HTMLElement>('[data-wf-lettering]');
            const wfWell = card.querySelector<HTMLElement>('[data-wf-well]');
            const wfCta = card.querySelector<HTMLElement>('[data-wf-cta]');

            const bannerEl = card.querySelector<HTMLElement>('[data-cursor-banner]');
            const letteringEl = card.querySelector<HTMLElement>('[data-cursor-lettering]');
            const wellEl = card.querySelector<HTMLElement>('[data-cursor-well]');
            const ctaEl = card.querySelector<HTMLElement>('[data-cursor-cta]');

            const cardRect = card.getBoundingClientRect();
            const cardX = cardRect.left - secRect.left;
            const cardY = cardRect.top - secRect.top;
            const cardW = cardRect.width;
            const cardH = cardRect.height;

            const bRect = bannerEl?.getBoundingClientRect();
            const bX = bRect ? bRect.left - secRect.left : cardX;
            const bY = bRect ? bRect.top - secRect.top : cardY;
            const bW = bRect ? bRect.width : cardW;
            const bH = bRect ? bRect.height : 132;

            const lRect = letteringEl?.getBoundingClientRect();
            const lX = lRect ? lRect.left - secRect.left : cardX + 24;
            const lY = lRect ? lRect.top - secRect.top : cardY + 150;
            const lW = lRect ? lRect.width : cardW - 48;
            const lH = lRect ? lRect.height : 96;

            const wRect = wellEl?.getBoundingClientRect();
            const wX = wRect ? wRect.left - secRect.left : cardX + 24;
            const wY = wRect ? wRect.top - secRect.top : cardY + cardH * 0.68;

            const ctaRect = ctaEl?.getBoundingClientRect();
            const ctaX = ctaRect ? ctaRect.left - secRect.left + ctaRect.width * 0.65 : cardX + cardW * 0.75;
            const ctaY = ctaRect ? ctaRect.top - secRect.top + ctaRect.height * 0.5 : cardY + cardH * 0.88;

            const hasCursors = idx < 3;
            const baseT = hasCursors ? cardBaseTimes[idx] : 1.05 + (idx - 3) * 0.14;
            const roles = hasCursors ? cardCursorAssignments[idx] : null;

            // 1) Outer Box Cursor: starts at exact (cardX, cardY) -> bottom-right (cardX+cardW, cardY+cardH)
            const boxDur = 0.34;
            if (marquee) {
              tl.set(marquee, { opacity: 1, scaleX: 0, scaleY: 0 }, baseT);
              tl.to(marquee, { scaleX: 1, scaleY: 1, duration: boxDur, ease: 'power2.out' }, baseT);
            }
            if (roles) {
              const boxCursor = positionCursorAtOrigin(roles[0], cardX, cardY, baseT);
              if (boxCursor) {
                const bxEnd = cardX + cardW - 2;
                const byEnd = cardY + cardH - 2;
                tl.to(boxCursor, { x: bxEnd, y: byEnd, duration: boxDur, ease: 'power2.out' }, baseT);
                trackCursorEnd(roles[0], bxEnd, byEnd, baseT + boxDur);
              }
            }

            // 2) Picture Box Cursor: starts at exact (bX, bY) -> banner bottom-right (bX+bW, bY+bH)
            const picStart = baseT + 0.08;
            const picDur = 0.28;
            if (bannerMarquee) {
              tl.set(bannerMarquee, { opacity: 1, scaleX: 0, scaleY: 0 }, picStart);
              tl.to(bannerMarquee, { scaleX: 1, scaleY: 1, duration: picDur, ease: 'power2.out' }, picStart);
              tl.to(bannerMarquee, { opacity: 0, duration: 0.14, ease: 'power1.out' }, picStart + picDur + 0.04);
            }
            if (roles) {
              const picCursor = positionCursorAtOrigin(roles[1], bX, bY, picStart);
              if (picCursor) {
                const pxEnd = bX + bW - 2;
                const pyEnd = bY + bH - 2;
                tl.to(picCursor, { x: pxEnd, y: pyEnd, duration: picDur, ease: 'power2.out' }, picStart);
                trackCursorEnd(roles[1], pxEnd, pyEnd, picStart + picDur);
              }
            }
            if (wfBanner) {
              tl.to(wfBanner, { opacity: 0, duration: 0.16, ease: 'power1.out' }, picStart + picDur);
            }

            // 3) Lettering Cursor: starts at top-left of text block (lX, lY) -> sweeps badge/title/summary
            const letStart = baseT + 0.16;
            const letDur = 0.24;
            if (roles) {
              const letCursor = positionCursorAtOrigin(roles[2], lX, lY, letStart);
              if (letCursor) {
                const lxEnd = lX + lW * 0.72;
                const lyEnd = lY + lH * 0.68;
                tl.to(letCursor, { x: lxEnd, y: lyEnd, duration: letDur, ease: 'power2.out' }, letStart);
                trackCursorEnd(roles[2], lxEnd, lyEnd, letStart + letDur);
              }
            }
            if (wfLettering) {
              tl.to(wfLettering, { opacity: 0, duration: 0.16, ease: 'power1.out' }, letStart + letDur * 0.85);
            }

            // 4) Well & CTA Cursor: starts at prize well top-left (wX, wY) -> sweeps down & taps CTA
            const wellStart = baseT + 0.24;
            const ctaArrive = wellStart + 0.2;
            if (roles) {
              const ctaCursor = positionCursorAtOrigin(roles[3], wX, wY, wellStart);
              if (ctaCursor) {
                tl.to(ctaCursor, { x: ctaX, y: ctaY, duration: 0.2, ease: 'power2.inOut' }, wellStart);
                tl.to(ctaCursor, { scale: 0.84, duration: 0.05, ease: 'power2.out' }, ctaArrive);
                tl.to(ctaCursor, { scale: 1, duration: 0.06, ease: 'power2.out' }, ctaArrive + 0.05);
                trackCursorEnd(roles[3], ctaX, ctaY, ctaArrive + 0.11);
              }
            }
            if (wfWell) {
              tl.to(wfWell, { opacity: 0, duration: 0.14, ease: 'power1.out' }, wellStart + 0.12);
            }
            if (wfCta) {
              tl.to(wfCta, { opacity: 0, duration: 0.14, ease: 'power1.out' }, ctaArrive);
            }
            if (wfLayer) {
              tl.to(wfLayer, { opacity: 0, duration: 0.16, ease: 'power1.out' }, ctaArrive + 0.04);
            }
            if (marquee) {
              tl.to(marquee, { opacity: 0, duration: 0.18, ease: 'power1.out' }, ctaArrive + 0.05);
            }
          });

          // Exit every cursor smoothly from its final settled position
          Object.entries(lastActiveAt).forEach(([idxStr, info]) => {
            const el = cursorRefs.current[Number(idxStr)];
            if (!el) return;
            tl.to(
              el,
              {
                x: info.x + 18,
                y: info.y + 14,
                opacity: 0,
                scale: 0.82,
                duration: 0.22,
                ease: 'power2.in',
              },
              info.endT + 0.06
            );
          });
        }, sectionEl);
      });
    };

    const handleBottomFallback = () => {
      if (hasTriggeredRef.current || cancelled) return;
      const nearPageBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
      if (!nearPageBottom) return;
      const rect = gridTarget.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        triggerBuild();
      }
    };

    const insetBottom = Math.min(150, Math.round(window.innerHeight * 0.2));
    observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          triggerBuild();
        }
      },
      { threshold: 0.05, rootMargin: `0px 0px -${insetBottom}px 0px` }
    );

    observer.observe(gridTarget);
    window.addEventListener('scroll', handleBottomFallback, { passive: true });
    handleBottomFallback();

    return () => {
      cancelled = true;
      observer?.disconnect();
      window.removeEventListener('scroll', handleBottomFallback);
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

        {/* Adaptive 28x28 Multiplayer Vector Cursors Layer */}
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
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="drop-shadow-[0_2px_5px_rgba(9,3,25,0.22)]"
                >
                  <path
                    d="M4 3L19.5 11.2L12.6 13.4L10.2 20.5L4 3Z"
                    fill={cursor.fill}
                    stroke={cursor.stroke}
                    strokeWidth="1.75"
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
