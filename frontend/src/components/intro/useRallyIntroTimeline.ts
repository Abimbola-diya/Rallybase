import { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { COLOR_COMBOS, INTRO_COLORS, INTRO_TIMINGS, BALL_SPECS } from './intro.constants';
import type { ColorComboOption } from './intro.constants';
import type { WordmarkRefs, AnimationStage, BallColorMode, HollowMode } from './intro.types';
import { soundFx } from './soundEffects';

interface UseRallyIntroProps {
  refs: WordmarkRefs;
  onComplete?: () => void;
  autoStart?: boolean;
  loop?: boolean;
  colorCombo?: ColorComboOption;
  ballColorMode?: BallColorMode;
  hollowMode?: HollowMode;
}

interface DyeTransition {
  fromColor: string;
  toColor: string;
  duration: number;
  fromHollow?: boolean;
  toHollow?: boolean;
}

function isBlackColor(color: string): boolean {
  return color.toUpperCase() === INTRO_COLORS.black;
}

function isWordHollowState(
  wordKey: 'rally' | 'base' | 'com',
  color: string,
  hollowMode: HollowMode,
  phase: 'start' | 'forward' | 'backward'
): boolean {
  if (hollowMode === 'all') return phase === 'start';
  if (hollowMode === 'base-only') return wordKey === 'base' && isBlackColor(color);
  return wordKey === 'com' && isBlackColor(color);
}

function getDyeElements(word: SVGGElement) {
  return {
    base: word.querySelector<SVGTextElement>('[data-dye-base]'),
    overlay: word.querySelector<SVGGElement>('[data-dye-overlay]'),
    inkMain: word.querySelector<SVGCircleElement>('[data-ink-main]'),
    inkL: word.querySelector<SVGCircleElement>('[data-ink-l]'),
    inkR: word.querySelector<SVGCircleElement>('[data-ink-r]'),
    hollowOutline: word.querySelector<SVGTextElement>('[data-hollow-outline]'),
    impactCharsGroup: word.querySelector<SVGGElement>('[data-impact-chars]'),
    impactChars: Array.from(word.querySelectorAll<SVGGElement>('[data-impact-char]')),
    maxR: Number(word.getAttribute('data-max-r') ?? 320),
  };
}

/**
 * Syncs per-character SVG nodes inside `word` to match exact solid/hollow visual state
 * right when handing off to per-letter impact shockwaves.
 */
function syncImpactCharsAppearance(word: SVGGElement, color: string, isHollow: boolean) {
  const fills = word.querySelectorAll<SVGTextElement>('[data-impact-fill]');
  const outlines = word.querySelectorAll<SVGTextElement>('[data-impact-outline]');
  fills.forEach((f) => gsap.set(f, { attr: { fill: isHollow ? '#FFFFFF' : color } }));
  outlines.forEach((o) =>
    gsap.set(o, { opacity: isHollow ? 1 : 0, attr: { stroke: color } })
  );
}

/** Contact window (s): ball and struck word edge travel together while both compress. */
const CONTACT_DUR = 0.056;

/**
 * Triggers a fluid, organic bilateral compression wave across all letters when hit from either
 * or both ends: symmetric hits compress inward toward the middle while preserving upright posture;
 * asymmetric strength lets the stronger strike sweep straight through the word.
 */
function triggerBilateralWordImpact(
  tl: gsap.core.Timeline,
  charNodes: SVGGElement[],
  hitTime: number,
  leftStrength: number,
  rightStrength: number
) {
  const n = charNodes.length;
  const leftDominates = leftStrength >= rightStrength * 2.2;

  charNodes.forEach((node, idx) => {
    const distL = idx;
    const distR = n - 1 - idx;
    const leftImp = leftStrength * Math.pow(0.79, distL);
    const rightImp = rightStrength * Math.pow(0.79, distR);
    const delay = (leftDominates ? distL : Math.min(distL, distR)) * 0.013;

    const netDx = 13.5 * (leftImp - rightImp);
    const compress = Math.min(1.55, Math.max(leftImp, rightImp) + 0.35 * Math.min(leftImp, rightImp));
    const sx = 1 - 0.105 * compress;
    const sy = 1 + 0.072 * compress;
    const dy = -2.0 * Math.min(leftImp, rightImp);

    tl.to(node, {
      x: netDx,
      y: dy,
      scaleX: sx,
      scaleY: sy,
      duration: CONTACT_DUR,
      ease: 'power2.out',
    }, hitTime + delay);

    // Soft, slower spring-back so the ball is pushed out by the word instead of being overlapped by it
    tl.to(node, {
      x: 0,
      y: 0,
      scaleX: 1,
      scaleY: 1,
      duration: 0.55 + delay * 0.6,
      ease: 'elastic.out(1, 0.6)',
    }, hitTime + delay + CONTACT_DUR);
  });
}

function setWordHollowColor(word: SVGGElement, outlineColor: string) {
  const { base, overlay, inkMain, inkL, inkR, hollowOutline } = getDyeElements(word);
  if (base) gsap.set(base, { opacity: 1, attr: { fill: '#FFFFFF' } });
  if (overlay) gsap.set(overlay, { opacity: 0 });
  if (hollowOutline) gsap.set(hollowOutline, { opacity: 1, attr: { stroke: outlineColor } });
  const circles = [inkMain, inkL, inkR].filter((c): c is SVGCircleElement => c !== null);
  if (circles.length) {
    gsap.set(circles, { attr: { r: 0, fill: outlineColor } });
  }
}

function setWordSolidColor(word: SVGGElement, color: string) {
  const { base, overlay, inkMain, inkL, inkR, hollowOutline } = getDyeElements(word);
  if (base) gsap.set(base, { opacity: 1, attr: { fill: color } });
  if (overlay) gsap.set(overlay, { opacity: 0 });
  if (hollowOutline) gsap.set(hollowOutline, { opacity: 0 });
  const circles = [inkMain, inkL, inkR].filter((c): c is SVGCircleElement => c !== null);
  if (circles.length) {
    gsap.set(circles, { attr: { r: 0, fill: color } });
  }
}

/**
 * Hitch-free Newtonian parabolic arc between two points with optional mid-air
 * dye color pre-loading on the ball's core.
 */
function addParabolicArc(
  tl: gsap.core.Timeline,
  ball: HTMLElement,
  ballBody: HTMLElement | null,
  ballFill: SVGCircleElement | null,
  shadow: HTMLElement,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  peakLift: number,
  arcDuration: number,
  startTime: number,
  nextBallColor?: string,
  shadowFloorY?: number,
): number {
  const peakY = Math.min(fromY, toY) - peakLift;
  const dyUp = Math.max(10, fromY - peakY);
  const dyDown = Math.max(10, toY - peakY);

  const sqrtUp = Math.sqrt(dyUp);
  const sqrtDown = Math.sqrt(dyDown);
  const upRatio = sqrtUp / (sqrtUp + sqrtDown);
  const downRatio = 1 - upRatio;

  const upDur = arcDuration * upRatio;
  const downDur = arcDuration * downRatio;
  const apexX = fromX + (toX - fromX) * upRatio;
  const apexShadowY =
    shadowFloorY ?? fromY + (toY - fromY) * upRatio + BALL_SPECS.diameter * 0.55;
  const endShadowY = shadowFloorY ?? toY + BALL_SPECS.diameter * 0.55;

  // ── UP HALF ───────────────────────────────────────────────────────────
  tl.to(ball, {
    x: apexX,
    duration: upDur,
    ease: 'none',
    force3D: false,
  }, startTime);

  tl.to(ball, {
    y: peakY,
    duration: upDur,
    ease: 'power1.out',
    force3D: false,
  }, startTime);

  if (ballBody) {
    tl.to(ballBody, {
      scaleX: BALL_SPECS.stretchX,
      scaleY: BALL_SPECS.stretchY,
      duration: Math.min(0.11, upDur * 0.5),
      ease: 'power2.out',
      force3D: false,
    }, startTime + 0.025);
  }

  if (ballFill && nextBallColor) {
    tl.to(ballFill, {
      attr: { fill: nextBallColor },
      duration: arcDuration * 0.55,
      ease: 'power1.inOut',
    }, startTime + arcDuration * 0.08);
  }

  tl.to(shadow, {
    x: apexX,
    y: apexShadowY,
    scaleX: 0.35,
    scaleY: 0.35,
    opacity: 0.14,
    duration: upDur,
    ease: 'none',
  }, startTime);

  const apexTime = startTime + upDur;

  // ── DOWN HALF ─────────────────────────────────────────────────────────
  tl.to(ball, {
    x: toX,
    duration: downDur,
    ease: 'none',
    force3D: false,
  }, apexTime);

  tl.to(ball, {
    y: toY,
    duration: downDur,
    ease: 'power1.in',
    force3D: false,
  }, apexTime);

  if (ballBody) {
    tl.to(ballBody, {
      scaleX: BALL_SPECS.stretchX,
      scaleY: BALL_SPECS.stretchY,
      duration: downDur,
      ease: 'power1.in',
      force3D: false,
    }, apexTime);
  }

  tl.to(shadow, {
    x: toX,
    y: endShadowY,
    scaleX: 1,
    scaleY: 1,
    opacity: 0.72,
    duration: downDur,
    ease: 'power1.in',
  }, apexTime);

  return apexTime + downDur;
}

interface StrikeBall {
  ball: HTMLElement;
  body: HTMLElement | null;
  seams: SVGGElement | null;
  shadow: HTMLElement;
}

interface StrikeSide {
  b: StrikeBall;
  /** +1: ball approaches the word travelling right (left ball); -1: travelling left (right ball) */
  dir: 1 | -1;
  /** x of the word edge this ball hits (R's left edge / m's right edge) */
  wallX: number;
  radius: number;
}

interface StrikeSpec {
  /** Where the ball currently is when the drive begins (only used for seam spin distance) */
  fromX: number;
  driveStart: number;
  driveDur: number;
  driveEase: string;
  /** Speed stretch along the travel axis at the instant of contact */
  stretchX: number;
  stretchY: number;
  /** Compression along the travel axis while the word edge gives way */
  squashX: number;
  squashY: number;
  /** How far (px) the word edge travels during the contact window */
  wordPush: number;
  /** Floor x the ball rolls back to after the bounce (null: caller handles the rebound) */
  reboundX: number | null;
  reboundDur: number;
}

/** X of ball centre that touches the word wall with the given travel-axis stretch. */
function hitXFor(s: StrikeSide, stretchX: number): number {
  return s.wallX - s.dir * (s.radius * stretchX - 1);
}

/** Rolls a ball along the floor; seams spin exactly in proportion to distance travelled. */
function rollBall(
  tl: gsap.core.Timeline,
  b: StrikeBall,
  fromX: number,
  toX: number,
  duration: number,
  startTime: number,
  ease: string,
): number {
  const dx = toX - fromX;
  tl.to(b.ball, { x: toX, duration, ease, force3D: false }, startTime);
  tl.to(b.shadow, { x: toX, duration, ease }, startTime);
  if (b.seams && Math.abs(dx) > 0.5) {
    const circumference = Math.PI * BALL_SPECS.diameter;
    tl.to(b.seams, { rotation: `+=${(dx / circumference) * 360}`, duration, ease }, startTime);
  }
  return startTime + duration;
}

function shapeBall(
  tl: gsap.core.Timeline,
  b: StrikeBall,
  scaleX: number,
  scaleY: number,
  duration: number,
  startTime: number,
  ease: string,
) {
  if (b.body) {
    tl.to(b.body, { scaleX, scaleY, duration, ease, force3D: false }, startTime);
  }
}

/** Anticipation: the ball rolls AWAY from the word (slow-in / slow-out) and crouches slightly. */
function addWindup(
  tl: gsap.core.Timeline,
  s: StrikeSide,
  fromX: number,
  toX: number,
  startTime: number,
  duration: number,
): number {
  rollBall(tl, s.b, fromX, toX, duration, startTime, 'power2.inOut');
  shapeBall(tl, s.b, 1.05, 0.96, duration, startTime, 'power2.inOut');
  return startTime + duration;
}

/**
 * One physically-motivated strike:
 *  1. DRIVE   – constant-ish acceleration towards the word (ease-in), ball stretches with speed
 *  2. CONTACT – ball keeps moving WITH the word edge while both compress (same duration & ease as the word)
 *  3. REBOUND – the springing word pushes the ball back out; it rolls away and decays to rest (ease-out)
 */
function addStrike(
  tl: gsap.core.Timeline,
  s: StrikeSide,
  spec: StrikeSpec,
): { hitT: number; contactX: number; endT: number } {
  const hitX = hitXFor(s, spec.stretchX);

  rollBall(tl, s.b, spec.fromX, hitX, spec.driveDur, spec.driveStart, spec.driveEase);
  shapeBall(tl, s.b, spec.stretchX, spec.stretchY, spec.driveDur, spec.driveStart, spec.driveEase);

  const hitT = spec.driveStart + spec.driveDur;
  const penetration = spec.wordPush + s.radius * (spec.stretchX - spec.squashX);
  const contactX = hitX + s.dir * penetration;

  rollBall(tl, s.b, hitX, contactX, CONTACT_DUR, hitT, 'power2.out');
  shapeBall(tl, s.b, spec.squashX, spec.squashY, CONTACT_DUR, hitT, 'power2.out');

  const afterT = hitT + CONTACT_DUR;
  if (spec.reboundX === null) {
    return { hitT, contactX, endT: afterT };
  }

  rollBall(tl, s.b, contactX, spec.reboundX, spec.reboundDur, afterT, 'power3.out');
  shapeBall(tl, s.b, 1, 1, 0.2, afterT, 'back.out(2)');
  return { hitT, contactX, endT: afterT + spec.reboundDur };
}

/**
 * Pixels the struck edge of the word travels during the contact window
 * (mirrors the maths in triggerBilateralWordImpact so ball and word stay in contact).
 */
function wordEdgeShift(
  near: number,
  far: number,
  count: number,
  halfWidthPx: number,
  scale: number,
): number {
  const farAtEdge = far * Math.pow(0.79, count - 1);
  const net = 13.5 * Math.max(0, near - farAtEdge) * scale;
  const compress = Math.min(1.55, Math.max(near, farAtEdge) + 0.35 * Math.min(near, farAtEdge));
  return (net + halfWidthPx * 0.105 * compress) * 0.98;
}

/**
 * Triggers ball squash, optional word recoil, sound, and SVG turbulent dye dispersion
 * at `hitTime` without stalling the ball's parabolic motion.
 */
function triggerImpact(
  tl: gsap.core.Timeline,
  ballBody: HTMLElement | null,
  word: SVGGElement | null,
  pitch: number,
  hitTime: number,
  dye?: DyeTransition,
  relaxAfter = false,
) {
  tl.add(() => soundFx.playBallHit(pitch), hitTime);

  if (ballBody) {
    tl.to(ballBody, {
      scaleX: BALL_SPECS.squashX,
      scaleY: BALL_SPECS.squashY,
      duration: 0.03,
      ease: 'power2.out',
      force3D: false,
    }, hitTime);

    if (relaxAfter) {
      tl.to(ballBody, {
        scaleX: 1,
        scaleY: 1,
        duration: 0.14,
        ease: 'elastic.out(1, 0.5)',
        force3D: false,
      }, hitTime + 0.03);
    }
  }

  if (word) {
    tl.to(word, {
      y: 4.5,
      duration: 0.035,
      ease: 'power2.out',
    }, hitTime);

    tl.to(word, {
      y: 0,
      duration: 0.22,
      ease: 'elastic.out(1.0, 0.42)',
    }, hitTime + 0.035);
  }

  if (word && dye) {
    const { base, overlay, inkMain, inkL, inkR, hollowOutline, maxR } = getDyeElements(word);
    const fromHollow = Boolean(dye.fromHollow);
    const toHollow = Boolean(dye.toHollow);
    const baseFill = fromHollow ? '#FFFFFF' : dye.fromColor;
    const inkFill = toHollow ? '#FFFFFF' : dye.toColor;

    if (base && overlay && inkMain && inkL && inkR) {
      tl.set(base, { attr: { fill: baseFill } }, hitTime);
      tl.set(overlay, { opacity: 1 }, hitTime);
      tl.set([inkMain, inkL, inkR], { attr: { fill: inkFill } }, hitTime);

      if (hollowOutline) {
        tl.set(hollowOutline, { opacity: fromHollow ? 1 : 0 }, hitTime);
        if (toHollow) {
          tl.set(hollowOutline, { attr: { stroke: INTRO_COLORS.black } }, hitTime);
        }
        if (fromHollow !== toHollow) {
          tl.to(
            hollowOutline,
            {
              opacity: toHollow ? 1 : 0,
              duration: toHollow ? dye.duration * 0.72 : dye.duration * 0.5,
              ease: 'power1.out',
            },
            toHollow ? hitTime : hitTime + 0.04
          );
        }
      }

      tl.fromTo(
        inkMain,
        { attr: { r: 2 } },
        {
          attr: { r: maxR },
          duration: dye.duration,
          ease: 'power2.out',
        },
        hitTime
      );

      tl.fromTo(
        inkL,
        { attr: { r: 1 } },
        {
          attr: { r: maxR * 0.92 },
          duration: dye.duration * 0.94,
          ease: 'power1.out',
        },
        hitTime + 0.025
      );

      tl.fromTo(
        inkR,
        { attr: { r: 1 } },
        {
          attr: { r: maxR * 0.94 },
          duration: dye.duration * 1.04,
          ease: 'power3.out',
        },
        hitTime + 0.015
      );

      // Lock crisp vector fill once ink splash covers the word completely
      const lockTime = hitTime + dye.duration * 1.04;
      tl.set(base, { attr: { fill: toHollow ? '#FFFFFF' : dye.toColor } }, lockTime);
      tl.set(overlay, { opacity: 0 }, lockTime);
    }
  }
}

export function useRallyIntroTimeline({
  refs,
  onComplete,
  autoStart = true,
  loop = false,
  colorCombo = COLOR_COMBOS[0],
  ballColorMode = 'dynamic',
  hollowMode = 'all',
}: UseRallyIntroProps) {
  const [stage, setStage] = useState<AnimationStage>('idle');
  const [isCompleted, setIsCompleted] = useState(false);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const loopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refsRef = useRef(refs);
  refsRef.current = refs;

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const loopRef = useRef(loop);
  loopRef.current = loop;

  const colorComboRef = useRef(colorCombo);
  colorComboRef.current = colorCombo;

  const ballColorModeRef = useRef(ballColorMode);
  ballColorModeRef.current = ballColorMode;

  const hollowModeRef = useRef(hollowMode);
  hollowModeRef.current = hollowMode;

  const playRef = useRef<() => void>(() => { });

  const buildTimeline = useCallback(() => {
    const {
      containerRef,
      overlayBgRef,
      wordmarkSvgRef,
      rallyRef,
      baseRef,
      comRef,
      ballRef,
      ballShadowRef,
      ball2Ref,
      ball2ShadowRef,
      splitBridgeRef,
    } = refsRef.current;

    if (
      !containerRef.current ||
      !wordmarkSvgRef.current ||
      !rallyRef.current ||
      !baseRef.current ||
      !comRef.current ||
      !ballRef.current ||
      !ballShadowRef.current ||
      !ball2Ref.current ||
      !ball2ShadowRef.current ||
      !splitBridgeRef.current
    ) {
      return null;
    }

    const ball = ballRef.current;
    const ballBody = ball.querySelector<HTMLElement>('[data-ball-body]');
    const ballFill = ball.querySelector<SVGCircleElement>('[data-ball-fill]');
    const ballSeams = ball.querySelector<SVGGElement>('[data-ball-seams]');
    const ballPurpleLobe = ball.querySelector<SVGPathElement>('[data-ball-purple-lobe]');
    const shadow = ballShadowRef.current;

    const ball2 = ball2Ref.current;
    const ball2Body = ball2.querySelector<HTMLElement>('[data-ball-body]');
    const ball2Fill = ball2.querySelector<SVGCircleElement>('[data-ball-fill]');
    const ball2Seams = ball2.querySelector<SVGGElement>('[data-ball-seams]');
    const ball2Occlusion = ball2.querySelector<SVGCircleElement>('[data-ball-occlusion]');
    const shadow2 = ball2ShadowRef.current;

    const splitBridge = splitBridgeRef.current;
    const bridgePath = splitBridge.querySelector<SVGPathElement>('[data-bridge-path]');
    const overlayBg = overlayBgRef.current;
    const wordmarkSvg = wordmarkSvgRef.current;

    const rallyWord = rallyRef.current;
    const baseWord = baseRef.current;
    const comWord = comRef.current;
    const container = containerRef.current;

    const combo = colorComboRef.current;
    const isDynamicBall = ballColorModeRef.current === 'dynamic';
    const currentHollowMode = hollowModeRef.current;

    const dyeTargets = [rallyWord, baseWord, comWord].flatMap((w) => {
      const { base, overlay, inkMain, inkL, inkR, hollowOutline, impactCharsGroup, impactChars } = getDyeElements(w);
      return [w, base, overlay, inkMain, inkL, inkR, hollowOutline, impactCharsGroup, ...impactChars].filter(
        (el): el is SVGGElement | SVGTextElement | SVGCircleElement => el !== null
      );
    });

    const hPlaceholders = Array.from(
      document.querySelectorAll<HTMLElement>('[data-brand-placeholder-h]')
    );
    const slotBoxes = Array.from(
      document.querySelectorAll<HTMLElement>('[data-brand-slot-box]')
    );
    const introMarquee = container.querySelector<HTMLElement>('[data-intro-marquee]');
    const introCursors = Array.from(
      container.querySelectorAll<HTMLElement>('[data-intro-cursor]')
    );

    // ── RESET FIRST (before measuring bounding boxes!) ───────────────────
    gsap.killTweensOf(
      [
        ball, ballBody, ballFill, ballSeams, ballPurpleLobe, shadow,
        ball2, ball2Body, ball2Fill, ball2Seams, ball2Occlusion, shadow2,
        splitBridge, bridgePath, overlayBg, wordmarkSvg, container,
        introMarquee, ...introCursors,
        ...hPlaceholders, ...slotBoxes, ...dyeTargets,
      ].filter(Boolean)
    );

    if (introMarquee) gsap.set(introMarquee, { opacity: 0, scaleX: 0, scaleY: 0 });
    if (introCursors.length) gsap.set(introCursors, { opacity: 0, scale: 0.8 });

    if (overlayBg) gsap.set(overlayBg, { opacity: 1 });
    gsap.set(shadow, { visibility: 'visible' });
    if (ballPurpleLobe) gsap.set(ballPurpleLobe, { opacity: 0 });
    if (hPlaceholders.length) gsap.set(hPlaceholders, { opacity: 1, scale: 1 });
    if (slotBoxes.length) gsap.set(slotBoxes, { backgroundColor: '#DECAFF' });

    gsap.set(wordmarkSvg, { x: 0, skewX: 0, opacity: 1 });
    [rallyWord, baseWord, comWord].forEach((w) => {
      const { impactCharsGroup, impactChars } = getDyeElements(w);
      if (impactCharsGroup) gsap.set(impactCharsGroup, { opacity: 0 });
      if (impactChars.length) {
        gsap.set(impactChars, { x: 0, y: 0, scaleX: 1, scaleY: 1, skewX: 0 });
      }
    });

    const initialBallColor = isDynamicBall ? combo.forward.rally : INTRO_COLORS.ballCore;

    if (ballSeams) gsap.set(ballSeams, { rotation: 0, svgOrigin: '50 50' });
    if (ballBody) gsap.set(ballBody, { scaleX: 1, scaleY: 1, force3D: false });
    if (ballFill) gsap.set(ballFill, { attr: { fill: initialBallColor } });

    if (ball2Seams) gsap.set(ball2Seams, { rotation: 0, svgOrigin: '50 50' });
    if (ball2Body) gsap.set(ball2Body, { scaleX: 1, scaleY: 1, force3D: false });
    if (ball2Fill) gsap.set(ball2Fill, { attr: { fill: initialBallColor } });
    if (ball2Occlusion) gsap.set(ball2Occlusion, { opacity: 0 });
    gsap.set(ball2, { opacity: 0, scale: BALL_SPECS.baseScale, zIndex: 40, force3D: false });
    gsap.set(shadow2, { opacity: 0, scaleX: 0.6, scaleY: 0.6 });

    gsap.set(splitBridge, { opacity: 0 });
    if (bridgePath) gsap.set(bridgePath, { attr: { d: '', fill: initialBallColor } });

    const applyInitialWord = (el: SVGGElement, key: 'rally' | 'base' | 'com', color: string) => {
      if (isWordHollowState(key, color, currentHollowMode, 'start')) {
        setWordHollowColor(el, color);
      } else {
        setWordSolidColor(el, color);
      }
    };

    gsap.set([rallyWord, baseWord, comWord], { y: 0, opacity: 0 });
    applyInitialWord(rallyWord, 'rally', combo.start.rally);
    applyInitialWord(baseWord, 'base', combo.start.base);
    applyInitialWord(comWord, 'com', combo.start.com);
    gsap.set(container, { clearProps: 'transform', opacity: 1 });

    // Measure tight <text> glyph boxes directly
    const getTextRect = (word: SVGGElement) =>
      (word.querySelector('[data-dye-base]') ?? word).getBoundingClientRect();

    const containerRect = container.getBoundingClientRect();
    const rallyRect = getTextRect(rallyWord);
    const baseRect = getTextRect(baseWord);
    const comRect = getTextRect(comWord);

    const d = BALL_SPECS.diameter;
    const radius = d * 0.5;

    // Exact alphabetic baseline where 'R', 'base', and '.com' stand (bottom beside R & m)
    let floorLineY = baseRect.bottom - containerRect.top - d * 1.1;
    const rTextEl = rallyWord.querySelector<SVGTextElement>('[data-dye-base]');
    const svgOwner = rallyWord.ownerSVGElement;
    if (rTextEl && svgOwner && rTextEl.getNumberOfChars() > 0) {
      const ctm = rTextEl.getScreenCTM();
      if (ctm) {
        const startR = rTextEl.getStartPositionOfChar(0);
        const pt = svgOwner.createSVGPoint();
        pt.x = startR.x;
        pt.y = startR.y;
        const vBaseline = pt.matrixTransform(ctm);
        floorLineY = vBaseline.y - containerRect.top;
      }
    }

    // Measure exact horizontal center & visual ink top of a specific target glyph in each word
    const measureCanvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
    const measureCtx = measureCanvas?.getContext('2d') ?? null;

    const contactCharTop = (
      word: SVGGElement,
      rect: DOMRect,
      charIndex: number,
      fallbackGlyph: string,
      fallbackRatio: number
    ) => {
      const textEl = word.querySelector<SVGTextElement>('[data-dye-base]');
      const ownerSvg = word.ownerSVGElement;
      let targetX = rect.left + rect.width * 0.5 - containerRect.left;
      let glyphChar = fallbackGlyph;
      let ascent = rect.height * fallbackRatio;

      if (textEl && ownerSvg && textEl.getNumberOfChars() > charIndex) {
        glyphChar = textEl.textContent?.[charIndex] ?? fallbackGlyph;
        const ctm = textEl.getScreenCTM();
        if (ctm) {
          try {
            const ext = textEl.getExtentOfChar(charIndex);
            const midPt = ownerSvg.createSVGPoint();
            midPt.x = ext.x + ext.width * 0.5;
            midPt.y = ext.y;
            const vMid = midPt.matrixTransform(ctm);
            targetX = vMid.x - containerRect.left;
          } catch {
            // keep rect center fallback
          }
        }
      }

      if (textEl && measureCtx) {
        const cs = window.getComputedStyle(textEl);
        const fs = parseFloat(cs.fontSize) || 96;
        measureCtx.font = `${cs.fontWeight || '500'} ${fs}px ${cs.fontFamily || 'sans-serif'}`;
        const m = measureCtx.measureText(glyphChar);
        if (m.actualBoundingBoxAscent > 0) {
          ascent = m.actualBoundingBoxAscent;
        } else {
          ascent = fs * fallbackRatio;
        }
      }

      const inkTopY = floorLineY - ascent;
      return {
        x: targetX,
        // Squash scaleY bottoms at (center + radius * squashY); kiss flush onto target glyph's ink top
        y: inkTopY - radius * BALL_SPECS.squashY + 1.5,
      };
    };

    const pR = contactCharTop(rallyWord, rallyRect, 2, 'l', 0.72); // middle first 'l' in Rally
    const pB = contactCharTop(baseWord, baseRect, 1, 'a', 0.52);   // middle 'a' in base
    const pC = contactCharTop(comWord, comRect, 2, 'o', 0.52);     // middle 'o' in .com
    const pC1 = { x: pC.x - 5, y: pC.y };
    const pC2 = { x: pC.x + 5, y: pC.y };

    // Balls may travel anywhere in the VIEWPORT (the stage box only hugs the wordmark, so clamping to it
    // is what squeezed the balls against the letters)
    const vpW = typeof window !== 'undefined' ? window.innerWidth : 1200;
    const viewMinX = -containerRect.left + radius * 2.4;

    const baselineFloorY = floorLineY - radius; // ball bottom rests flush on floorLineY
    const flankShadowY = floorLineY + 1;

    // Breathing room on the left so the ball gets a long run-up
    const wordLeftX = rallyRect.left - containerRect.left;
    const flankGap = Math.max(d * 2.4, Math.min(d * 5, (wordLeftX - viewMinX) * 0.6));
    const leftFlankX = wordLeftX - flankGap;

    const centerStageX = containerRect.width * 0.5;
    const centerStageY = baselineFloorY - d * 0.35;

    const startX = pR.x - 95;
    const startY = pR.y - BALL_SPECS.arcHeight * 1.35;

    gsap.set(ball, {
      x: startX,
      y: startY,
      scale: BALL_SPECS.baseScale,
      opacity: 0,
      zIndex: 40,
      force3D: false,
    });
    gsap.set(shadow, { x: startX, y: pR.y + d * 0.55, scaleX: 0.3, scaleY: 0.3, opacity: 0 });

    const tl = gsap.timeline({ paused: true, onStart: () => setStage('cursor-draw') });

    const fDur = INTRO_TIMINGS.arcDuration;
    const rDur = INTRO_TIMINGS.returnArcDuration;
    const lift = BALL_SPECS.arcHeight;

    // ── ACT 0: MULTIPLAYER CURSORS DRAW THE RALLYBASE.COM LETTERMARK ─────
    let t = 0;
    const wmLeft = rallyRect.left - containerRect.left - 16;
    const wmTop = Math.min(rallyRect.top, baseRect.top, comRect.top) - containerRect.top - 10;
    const wmRight = comRect.right - containerRect.left + 16;
    const wmBottom = Math.max(rallyRect.bottom, baseRect.bottom, comRect.bottom) - containerRect.top + 8;
    const wmW = Math.max(100, wmRight - wmLeft);
    const wmH = Math.max(44, wmBottom - wmTop);

    const boxDrawDur = 0.42;
    const cBox = introCursors[0];
    const cRally = introCursors[1];
    const cBase = introCursors[2];
    const cCom = introCursors[3];

    if (introMarquee) {
      tl.set(
        introMarquee,
        { left: wmLeft, top: wmTop, width: wmW, height: wmH, scaleX: 0, scaleY: 0, opacity: 1 },
        t
      );
      tl.to(
        introMarquee,
        { scaleX: 1, scaleY: 1, duration: boxDrawDur, ease: 'power2.out' },
        t
      );
    }

    // Cursor 0 starts strictly at top-left (wmLeft, wmTop) and drags corner-to-corner
    if (cBox) {
      tl.set(cBox, { x: wmLeft, y: wmTop, opacity: 0, scale: 0.78 }, t);
      tl.to(cBox, { opacity: 1, scale: 1, duration: 0.08, ease: 'power2.out' }, t);
      tl.to(
        cBox,
        { x: wmLeft + wmW, y: wmTop + wmH, duration: boxDrawDur, ease: 'power2.out' },
        t
      );
      tl.to(
        cBox,
        { x: wmLeft + wmW + 24, y: wmTop + wmH + 16, opacity: 0, scale: 0.8, duration: 0.22, ease: 'power2.in' },
        0.74
      );
    }

    // Cursors 1, 2, 3 assemble 'Rally', 'base', and '.com' from each word's top-left corner
    const wordDrawSpecs: Array<{
      cursor: HTMLElement | undefined;
      word: SVGGElement;
      rect: DOMRect;
      startT: number;
    }> = [
        { cursor: cRally, word: rallyWord, rect: rallyRect, startT: 0.22 },
        { cursor: cBase, word: baseWord, rect: baseRect, startT: 0.34 },
        { cursor: cCom, word: comWord, rect: comRect, startT: 0.46 },
      ];

    wordDrawSpecs.forEach(({ cursor, word, rect, startT }) => {
      const wx = rect.left - containerRect.left;
      const wy = rect.top - containerRect.top + 6;
      const wEndX = wx + rect.width * 0.85;
      const wEndY = wy + rect.height * 0.45;

      if (cursor) {
        tl.set(cursor, { x: wx, y: wy, opacity: 0, scale: 0.78 }, startT);
        tl.to(cursor, { opacity: 1, scale: 1, duration: 0.08, ease: 'power2.out' }, startT);
        tl.to(cursor, { x: wEndX, y: wEndY, duration: 0.22, ease: 'power2.out' }, startT);
        tl.to(
          cursor,
          { x: wEndX + 18, y: wEndY - 22, opacity: 0, scale: 0.8, duration: 0.2, ease: 'power2.in' },
          0.74
        );
      }

      tl.to(word, { opacity: 1, duration: 0.14, ease: 'power1.out' }, startT + 0.14);
    });

    if (introMarquee) {
      tl.to(introMarquee, { opacity: 0, duration: 0.18, ease: 'power1.out' }, 0.72);
    }

    // ── ACT 1: FORWARD RALLY (Rally -> base -> .com, 1 Ball Only) ────────
    t = 0.96;
    tl.add(() => setStage('forward-rally'), t);
    const entryDur = fDur * 0.65;

    tl.to([ball, shadow], { opacity: 1, duration: 0.08, ease: 'none' }, t);
    tl.to(ball, { x: pR.x, duration: entryDur, ease: 'none', force3D: false }, t);
    tl.to(ball, { y: pR.y, duration: entryDur, ease: 'power1.in', force3D: false }, t);

    if (ballBody) {
      tl.to(ballBody, {
        scaleX: BALL_SPECS.stretchX,
        scaleY: BALL_SPECS.stretchY,
        duration: entryDur,
        ease: 'power1.in',
        force3D: false,
      }, t);
    }

    tl.to(shadow, {
      x: pR.x,
      y: pR.y + d * 0.55,
      scaleX: 1,
      scaleY: 1,
      opacity: 0.72,
      duration: entryDur,
      ease: 'power1.in',
    }, t);

    t += entryDur;

    const makeDye = (
      key: 'rally' | 'base' | 'com',
      fromPhase: 'start' | 'forward',
      toPhase: 'forward' | 'backward',
      fromColor: string,
      toColor: string,
      duration: number
    ): DyeTransition => ({
      fromColor,
      toColor,
      duration,
      fromHollow: isWordHollowState(key, fromColor, currentHollowMode, fromPhase),
      toHollow: isWordHollowState(key, toColor, currentHollowMode, toPhase),
    });

    // 1. Hits 'Rally'
    triggerImpact(
      tl, ballBody, rallyWord, 0.95, t,
      makeDye('rally', 'start', 'forward', combo.start.rally, combo.forward.rally, 0.56)
    );

    // 2. Arcs to 'base'
    t = addParabolicArc(
      tl, ball, ballBody, ballFill, shadow,
      pR.x, pR.y, pB.x, pB.y, lift, fDur, t,
      isDynamicBall ? combo.forward.base : undefined
    );
    triggerImpact(
      tl, ballBody, baseWord, 1.08, t,
      makeDye('base', 'start', 'forward', combo.start.base, combo.forward.base, 0.56)
    );

    // 3. Arcs to '.com'
    t = addParabolicArc(
      tl, ball, ballBody, ballFill, shadow,
      pB.x, pB.y, pC1.x, pC1.y, lift * 0.92, fDur, t,
      isDynamicBall ? combo.forward.com : undefined
    );
    triggerImpact(
      tl, ballBody, comWord, 1.22, t,
      makeDye('com', 'start', 'forward', combo.start.com, combo.forward.com, 0.32)
    );

    // ── ACT 2: BACKWARD RALLY (.com -> .com -> base -> Rally, 1 Ball) ────
    const reverseStart = t;
    tl.add(() => setStage('reverse-rally'), reverseStart);

    if (ballSeams) {
      tl.to(ballSeams, { rotation: 420, duration: reverseStart, ease: 'none' }, 0);
    }

    // 4. Jumps AGAIN on '.com'
    t = addParabolicArc(
      tl, ball, ballBody, ballFill, shadow,
      pC1.x, pC1.y, pC2.x, pC2.y, lift * 0.70, rDur * 0.85, t,
      isDynamicBall ? combo.backward.com : undefined
    );
    triggerImpact(
      tl, ballBody, comWord, 1.32, t,
      makeDye('com', 'forward', 'backward', combo.forward.com, combo.backward.com, 0.48)
    );

    // 5. From '.com', jumps on 'base'
    t = addParabolicArc(
      tl, ball, ballBody, ballFill, shadow,
      pC2.x, pC2.y, pB.x, pB.y, lift * 0.95, rDur, t,
      isDynamicBall ? combo.backward.base : undefined
    );
    triggerImpact(
      tl, ballBody, baseWord, 1.15, t,
      makeDye('base', 'forward', 'backward', combo.forward.base, combo.backward.base, 0.50)
    );

    // 6. From 'base', jumps on 'Rally'
    t = addParabolicArc(
      tl, ball, ballBody, ballFill, shadow,
      pB.x, pB.y, pR.x, pR.y, lift * 1.05, rDur, t,
      isDynamicBall ? combo.backward.rally : undefined
    );
    triggerImpact(
      tl, ballBody, rallyWord, 1.35, t,
      makeDye('rally', 'forward', 'backward', combo.forward.rally, combo.backward.rally, 0.48)
    );

    if (ballSeams) {
      tl.to(ballSeams, { rotation: -140, duration: t - reverseStart, ease: 'none' }, reverseStart);
    }

    // ── ACT 3: BACK TO 'base', BOUNCE ON 'base', & SPLIT ON 'base' ────────
    tl.add(() => setStage('flank-bounce'), t + 0.02);

    // 7. From 'Rally', hops back onto 'base'
    const returnToBaseStart = t;
    t = addParabolicArc(
      tl, ball, ballBody, ballFill, shadow,
      pR.x, pR.y, pB.x, pB.y, lift * 0.85, rDur * 0.95, t,
      isDynamicBall ? combo.backward.base : undefined
    );
    triggerImpact(tl, ballBody, baseWord, 1.24, t);

    // 8. Bounces once directly on 'base' before lifting to divide
    t = addParabolicArc(
      tl, ball, ballBody, ballFill, shadow,
      pB.x, pB.y, pB.x, pB.y, 44, 0.30, t
    );
    triggerImpact(tl, ballBody, baseWord, 1.32, t);

    if (ballSeams) {
      tl.to(ballSeams, { rotation: 90, duration: t - returnToBaseStart, ease: 'none' }, returnToBaseStart);
    }

    // Rebounds lightly above 'base' to divide
    const splitX = pB.x;
    const splitY = pB.y - 44;
    const reboundDur = 0.22;
    const splitFloorY = pB.y + d * 0.55;

    tl.to(ball, { x: splitX, duration: reboundDur, ease: 'power1.out', force3D: false }, t);
    tl.to(ball, { y: splitY, duration: reboundDur, ease: 'power2.out', force3D: false }, t);
    tl.to(shadow, {
      x: splitX,
      y: splitFloorY,
      scaleX: 0.58,
      scaleY: 0.58,
      opacity: 0.36,
      duration: reboundDur,
      ease: 'power2.out',
    }, t);

    if (ballBody) {
      tl.to(ballBody, {
        scaleX: 1.08,
        scaleY: 0.94,
        duration: reboundDur * 0.6,
        ease: 'power1.out',
        force3D: false,
      }, t + 0.03);
      tl.to(ballBody, {
        scaleX: 1,
        scaleY: 1,
        duration: reboundDur * 0.4,
        ease: 'power1.inOut',
        force3D: false,
      }, t + reboundDur * 0.6);
    }

    t += reboundDur;

    const ball1FinalColor = isDynamicBall ? combo.backward.rally : INTRO_COLORS.ballCore;

    // ── ACT 4: THE SINGLE BALL ARCS OVER TO THE LEFT FLOOR TO GATHER ITS RUN-UP ──
    const flankStart = t;
    tl.add(() => setStage('flank-bounce'), flankStart);

    const runFlankSoftBounces = (
      b: HTMLElement,
      body: HTMLElement | null,
      fill: SVGCircleElement | null,
      sh: HTMLElement,
      fromX: number,
      targetX: number,
      shiftDir: -1 | 1,
      initialLift: number,
      initialDur: number,
      finalColor: string | undefined,
      basePitch: number,
      softDur: number,
    ) => {
      let curT = addParabolicArc(
        tl, b, body, fill, sh,
        fromX, splitY, targetX, baselineFloorY,
        initialLift, initialDur, flankStart,
        finalColor,
        flankShadowY
      );
      triggerImpact(tl, body, null, basePitch, curT);

      // Soft bounces hitting directly on the floor (bottom touches floorLineY & shadow)
      const restX = targetX + shiftDir * 4;
      const softCount = 2;
      for (let i = 0; i < softCount; i++) {
        curT = addParabolicArc(
          tl, b, body, fill, sh,
          i === 0 ? targetX : restX, baselineFloorY, restX, baselineFloorY,
          16, softDur, curT,
          undefined,
          flankShadowY
        );
        const isLast = i === softCount - 1;
        tl.add(() => soundFx.playBallHit(basePitch - 0.12), curT);
        if (body) {
          tl.to(body, {
            scaleX: 1.08,
            scaleY: 0.92,
            duration: 0.04,
            ease: 'power1.out',
            force3D: false,
          }, curT);
          if (isLast) {
            tl.to(body, {
              scaleX: 1,
              scaleY: 1,
              duration: 0.12,
              ease: 'power2.out',
              force3D: false,
            }, curT + 0.04);
          }
        }
      }

      return { endTime: curT, restX };
    };

    const leftTravel = Math.abs(splitX - leftFlankX);
    const leftArcDur = Math.min(0.95, Math.max(0.5, leftTravel / 650));
    const leftRes = runFlankSoftBounces(
      ball, ballBody, ballFill, shadow,
      splitX, leftFlankX, -1, 70, leftArcDur,
      isDynamicBall ? ball1FinalColor : undefined,
      0.94, 0.36
    );

    if (ballSeams) {
      tl.to(ballSeams, {
        rotation: `-=${(leftTravel / (Math.PI * d)) * 360}`,
        duration: leftArcDur + 0.3,
        ease: 'power1.out',
      }, flankStart);
    }

    t = leftRes.endTime + 0.06;

    // ── ACT 5: 2 CASCADING SHOCKWAVE ATTEMPTS ON 'R' -> 3RD SLIDES WORD RIGHT ─
    tl.add(() => setStage('word-impact'), t);

    // Measure exact left edge (and width) of 'R' so the left ball touches it flush
    let rLeftWallX = rallyRect.left - containerRect.left + 2;
    let rHalfWidthPx = radius * 2.8;
    let wordScale = 1;
    if (rTextEl && svgOwner && rTextEl.getNumberOfChars() > 0) {
      const ctm = rTextEl.getScreenCTM();
      if (ctm) {
        wordScale = Math.abs(ctm.a) || 1;
        try {
          const extR = rTextEl.getExtentOfChar(0);
          const lPt = svgOwner.createSVGPoint();
          lPt.x = extR.x;
          lPt.y = extR.y;
          const vLeft = lPt.matrixTransform(ctm);
          rLeftWallX = vLeft.x - containerRect.left + 2.5;
          rHalfWidthPx = extR.width * wordScale * 0.5;
        } catch {
          // keep fallback
        }
      }
    }

    const allCharNodes = [
      ...getDyeElements(rallyWord).impactChars,
      ...getDyeElements(baseWord).impactChars,
      ...getDyeElements(comWord).impactChars,
    ];
    const charCount = allCharNodes.length;

    // Seamlessly switch to per-character vector nodes at the exact moment of Act 5
    tl.add(() => {
      syncImpactCharsAppearance(
        rallyWord,
        combo.backward.rally,
        isWordHollowState('rally', combo.backward.rally, currentHollowMode, 'backward')
      );
      syncImpactCharsAppearance(
        baseWord,
        combo.backward.base,
        isWordHollowState('base', combo.backward.base, currentHollowMode, 'backward')
      );
      syncImpactCharsAppearance(
        comWord,
        combo.backward.com,
        isWordHollowState('com', combo.backward.com, currentHollowMode, 'backward')
      );
      [rallyWord, baseWord, comWord].forEach((w) => {
        const { base, overlay, hollowOutline, impactCharsGroup } = getDyeElements(w);
        if (base) gsap.set(base, { opacity: 0 });
        if (overlay) gsap.set(overlay, { opacity: 0 });
        if (hollowOutline) gsap.set(hollowOutline, { opacity: 0 });
        if (impactCharsGroup) gsap.set(impactCharsGroup, { opacity: 1 });
      });
    }, t);

    // ── Strike geometry: each ball only ever travels along its own floor lane ──
    const leftSide: StrikeSide = {
      b: { ball, body: ballBody, seams: ballSeams, shadow },
      dir: 1,
      wallX: rLeftWallX,
      radius,
    };

    const anchorL = hitXFor(leftSide, 1.1);
    const g0L = Math.max(0, anchorL - leftRes.restX); // gap between the ball and the wall at rest
    const maxGapL = Math.max(g0L + 4, anchorL - viewMinX);
    const gL = (gap: number) => Math.min(gap, maxGapL);
    const xL = (gap: number) => anchorL - gL(gap);

    // Gap plan (extra distance from the wall beyond the resting gap)
    const WIND1 = 40;
    const REB1 = 26;
    const REB2 = 36;
    const WIND3 = 78;
    const HOLD = 0.08;

    // Constant-acceleration drive time:  T = sqrt(2 * gap / a)  -> longer run-up = faster, more violent hit
    const driveDur = (gap: number, accel: number) => Math.sqrt((2 * Math.max(gap, 12)) / accel);
    const reboundTime = (dist: number) => Math.min(0.9, Math.max(0.4, dist / 170));
    const windDur = (dist: number, floor: number) => Math.max(floor, dist / 140);

    // The ball only strikes from the left: the whole word is shoved right (letters compress and the
    // wave travels along the word, plus the word itself is nudged as one body).
    const S1 = 1.0;
    const S2 = 1.42;
    const NUDGE1 = 7;
    const NUDGE2 = 13;
    const pushL = (strength: number) => wordEdgeShift(strength, 0, charCount, rHalfWidthPx, wordScale);
    const nudgeWord = (hitT: number, px: number) => {
      tl.to(wordmarkSvg, { x: px, duration: CONTACT_DUR, ease: 'power2.out' }, hitT);
      tl.to(wordmarkSvg, { x: 0, duration: 0.7, ease: 'elastic.out(1, 0.55)' }, hitT + CONTACT_DUR);
    };

    // ── Attempt #1: roll BACK to gather space, then accelerate FORWARD into the R ──
    const dd1 = driveDur(gL(g0L + WIND1), 1500);
    const wd1 = windDur(Math.max(0, gL(g0L + WIND1) - g0L), 0.36);
    const hit1T = t + wd1 + HOLD + dd1;
    addWindup(tl, leftSide, leftRes.restX, xL(g0L + WIND1), t, wd1);
    const s1 = addStrike(tl, leftSide, {
      fromX: xL(g0L + WIND1), driveStart: hit1T - dd1, driveDur: dd1, driveEase: 'power2.in',
      stretchX: 1.09, stretchY: 0.94, squashX: 0.88, squashY: 1.10,
      wordPush: pushL(S1) + NUDGE1, reboundX: xL(g0L + REB1), reboundDur: reboundTime(gL(g0L + REB1) + 20),
    });
    tl.add(() => {
      soundFx.playBallHit(0.82);
      soundFx.playPop(1.04, 0.22);
    }, hit1T);
    triggerBilateralWordImpact(tl, allCharNodes, hit1T, S1, 0);
    nudgeWord(hit1T, NUDGE1);

    // ── Attempt #2: rebound decays to a stop, then accelerates again – harder ──
    const dd2 = driveDur(gL(g0L + REB1), 2000);
    const hit2T = s1.endT + 0.03 + dd2;
    const s2 = addStrike(tl, leftSide, {
      fromX: xL(g0L + REB1), driveStart: hit2T - dd2, driveDur: dd2, driveEase: 'power2.in',
      stretchX: 1.12, stretchY: 0.92, squashX: 0.86, squashY: 1.12,
      wordPush: pushL(S2) + NUDGE2, reboundX: xL(g0L + REB2), reboundDur: reboundTime(gL(g0L + REB2) + 26),
    });
    tl.add(() => {
      soundFx.playBallHit(0.92);
      soundFx.playPop(0.88, 0.28);
    }, hit2T);
    triggerBilateralWordImpact(tl, allCharNodes, hit2T, S2, 0);
    nudgeWord(hit2T, NUDGE2);

    // ── Attempt #3: roll all the way back for a long run-up, then drive the word out to the right ──
    const dd3 = driveDur(gL(g0L + WIND3), 3000);
    const wd3 = windDur(Math.max(0, gL(g0L + WIND3) - gL(g0L + REB2)), 0.46);
    const w3Start = s2.endT + 0.03;
    const hit3T = w3Start + wd3 + HOLD + 0.02 + dd3;
    addWindup(tl, leftSide, xL(g0L + REB2), xL(g0L + WIND3), w3Start, wd3);

    const followDur = 0.065;
    const hit3X = hitXFor(leftSide, 1.15);
    const followX = hit3X + 26;
    rollBall(tl, leftSide.b, xL(g0L + WIND3), hit3X, dd3, hit3T - dd3, 'power2.in');
    shapeBall(tl, leftSide.b, 1.15, 0.90, dd3, hit3T - dd3, 'power2.in');

    // Follow-through right into the departing word, then rebound smoothly to rest
    rollBall(tl, leftSide.b, hit3X, followX, followDur, hit3T, 'power2.out');
    shapeBall(tl, leftSide.b, 0.85, 1.13, followDur * 0.65, hit3T, 'power2.out');
    const s3EndT = rollBall(
      tl, leftSide.b, followX, leftRes.restX,
      reboundTime(g0L + 42), hit3T + followDur, 'power2.out'
    );
    shapeBall(tl, leftSide.b, 1, 1, 0.2, hit3T + followDur, 'back.out(2)');

    tl.add(() => {
      soundFx.playBallHit(1.06);
      soundFx.playPop(1.16, 0.44);
    }, hit3T);

    // Quick accordion shockwave on hit with damped power2.out recovery (no elastic tug pulling 'R' back left)
    allCharNodes.forEach((node, idx) => {
      const decay = Math.pow(0.80, idx);
      const delay = idx * 0.008;
      tl.to(node, {
        x: 10 * decay,
        scaleX: 1 - 0.09 * decay,
        scaleY: 1 + 0.07 * decay,
        duration: 0.045,
        ease: 'power2.out',
      }, hit3T + delay);
      tl.to(node, {
        x: 0,
        scaleX: 1,
        scaleY: 1,
        duration: 0.20,
        ease: 'power2.out',
      }, hit3T + delay + 0.045);
    });

    // Continuous impulse launch straight from impact: max velocity at hit3T -> friction glide (power1.out)
    const slideDist = Math.max(vpW - containerRect.left - wordLeftX + 60, 380);
    const slideDur = Math.min(0.88, Math.max(0.62, slideDist / 950));
    tl.to(wordmarkSvg, { x: slideDist, duration: slideDur, ease: 'power1.out' }, hit3T);
    tl.to(wordmarkSvg, { opacity: 0, duration: 0.28, ease: 'power1.in' }, hit3T + slideDur - 0.28);
    const slideDoneT = hit3T + slideDur;

    // ── ACT 6: CENTER HOP & LEAP INTO WORKSPACE LOGO SLOT ──────────────
    const handoffStart = Math.max(slideDoneT, s3EndT) + 0.14;
    tl.add(() => setStage('logo-handoff'), handoffStart);
    if (ballFill) {
      tl.to(ballFill, { attr: { fill: INTRO_COLORS.pink }, duration: 0.16, ease: 'power1.out' }, handoffStart);
    }

    // 1. Hop cleanly from left rebound spot into center of screen
    let ht = addParabolicArc(
      tl, ball, ballBody, ballFill, shadow,
      leftRes.restX, baselineFloorY, centerStageX, centerStageY,
      54, 0.36, handoffStart,
      undefined,
      centerStageY + d * 0.55
    );
    tl.add(() => soundFx.playBallHit(0.92), ht);
    if (ballBody) {
      tl.to(ballBody, { scaleX: 1.09, scaleY: 0.91, duration: 0.045, ease: 'power2.out', force3D: false }, ht);
      tl.to(ballBody, { scaleX: 1, scaleY: 1, duration: 0.055, ease: 'power1.inOut', force3D: false }, ht + 0.045);
    }
    ht += 0.09;

    // 2. Dynamically measure whichever [data-rally-brand-slot] is currently visible (sidebar or mobile)
    const brandSlots = Array.from(document.querySelectorAll<HTMLElement>('[data-rally-brand-slot]'));
    const visibleSlot = brandSlots.find((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
    const badgeRect = visibleSlot?.getBoundingClientRect();
    const targetScreenX = badgeRect ? badgeRect.left + badgeRect.width * 0.5 : 38;
    const targetScreenY = badgeRect ? badgeRect.top + badgeRect.height * 0.5 : 32;
    const targetX = targetScreenX - containerRect.left;
    const targetY = targetScreenY - containerRect.top;
    const targetBallPx = badgeRect && badgeRect.width >= 30 ? 28 : 24;
    const targetScale = targetBallPx / d;
    const safeLift = Math.max(10, Math.min(24, targetScreenY - radius - 8));

    // Fade white backdrop independently so live HackWorkspace reveals underneath the leaping ball
    if (overlayBg) {
      tl.to(overlayBg, { opacity: 0, duration: 0.40, ease: 'power2.out' }, ht);
    }
    tl.to(shadow, { opacity: 0, duration: 0.14, ease: 'power1.out' }, ht);

    const leapDur = 0.52;
    if (ballSeams) {
      // Align stripes cleanly to BrandBallLogo's resting angle on touchdown
      tl.to(ballSeams, { rotation: 0, duration: leapDur, ease: 'power2.out' }, ht);
    }
    if (ballPurpleLobe) {
      // Full-pink body matches BrandBallLogo cleanly on touchdown
      tl.to(ballPurpleLobe, { opacity: 0, duration: leapDur * 0.3, ease: 'power1.out' }, ht);
    }
    tl.to(ball, { scale: targetScale, duration: leapDur, ease: 'power2.inOut', force3D: false }, ht);

    const leapEndT = addParabolicArc(
      tl, ball, ballBody, ballFill, shadow,
      centerStageX, centerStageY, targetX, targetY,
      safeLift, leapDur, ht,
      undefined,
      targetY + radius
    );
    // Keep shadow hidden once airborne toward the sidebar badge
    tl.set(shadow, { visibility: 'hidden' }, ht + 0.12);

    // Dissolve both the static 'H' and the lavender square enclosure as the 3D ball drops in
    if (hPlaceholders.length) {
      tl.to(hPlaceholders, {
        opacity: 0,
        scale: 0.5,
        duration: 0.08,
        ease: 'power2.in',
      }, Math.max(ht, leapEndT - 0.08));
    }
    if (slotBoxes.length) {
      tl.to(slotBoxes, {
        backgroundColor: 'rgba(222, 202, 255, 0)',
        duration: 0.10,
        ease: 'power2.in',
      }, Math.max(ht, leapEndT - 0.10));
    }

    // Touchdown tap & quick settle into the logo slot before handoff
    tl.add(() => soundFx.playBallHit(1.12), leapEndT);
    tl.to(ball, {
      scale: targetScale * 1.1,
      duration: 0.04,
      ease: 'power2.out',
      force3D: false,
    }, leapEndT);
    tl.to(ball, {
      scale: targetScale,
      duration: 0.06,
      ease: 'power2.out',
      force3D: false,
    }, leapEndT + 0.04);

    tl.add(() => {
      if (loopRef.current) {
        setStage('idle');
        loopTimerRef.current = setTimeout(() => {
          playRef.current();
        }, 500);
      } else {
        setStage('completed');
        setIsCompleted(true);
        onCompleteRef.current?.();
      }
    }, leapEndT + 0.11);

    return tl;
  }, []);

  const play = useCallback(() => {
    if (loopTimerRef.current) {
      clearTimeout(loopTimerRef.current);
      loopTimerRef.current = null;
    }
    setIsCompleted(false);
    timelineRef.current?.kill();
    const tl = buildTimeline();
    if (tl) {
      timelineRef.current = tl;
      tl.play(0);
    }
  }, [buildTimeline]);

  playRef.current = play;

  const skip = useCallback(() => {
    if (loopTimerRef.current) {
      clearTimeout(loopTimerRef.current);
      loopTimerRef.current = null;
    }
    timelineRef.current?.kill();
    const { containerRef: cRef, overlayBgRef, wordmarkSvgRef, rallyRef, baseRef, comRef } = refsRef.current;
    if (overlayBgRef.current) gsap.set(overlayBgRef.current, { opacity: 0 });
    if (wordmarkSvgRef.current) gsap.set(wordmarkSvgRef.current, { x: 0, skewX: 0, opacity: 1 });
    if (cRef.current) {
      const m = cRef.current.querySelector<HTMLElement>('[data-intro-marquee]');
      const cs = Array.from(cRef.current.querySelectorAll<HTMLElement>('[data-intro-cursor]'));
      if (m) gsap.set(m, { opacity: 0 });
      if (cs.length) gsap.set(cs, { opacity: 0 });
    }
    [rallyRef.current, baseRef.current, comRef.current].forEach((w) => {
      if (!w) return;
      gsap.set(w, { opacity: 1 });
      const { impactCharsGroup, impactChars } = getDyeElements(w);
      if (impactCharsGroup) gsap.set(impactCharsGroup, { opacity: 0 });
      if (impactChars.length) gsap.set(impactChars, { x: 0, y: 0, scaleX: 1, scaleY: 1, skewX: 0 });
    });
    const combo = colorComboRef.current;
    const applySkipWord = (el: SVGGElement | null, key: 'rally' | 'base' | 'com', color: string) => {
      if (!el) return;
      if (isWordHollowState(key, color, hollowModeRef.current, 'backward')) {
        setWordHollowColor(el, color);
      } else {
        setWordSolidColor(el, color);
      }
    };
    applySkipWord(rallyRef.current, 'rally', combo.backward.rally);
    applySkipWord(baseRef.current, 'base', combo.backward.base);
    applySkipWord(comRef.current, 'com', combo.backward.com);
    setStage('completed');
    setIsCompleted(true);
    onCompleteRef.current?.();
  }, []);

  useEffect(() => {
    if (!autoStart) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    // Wait until web-fonts are loaded and the wordmark has stopped changing size. Building the
    // timeline from stale glyph metrics puts the balls (and the m's wall) in the wrong place.
    const startWhenLayoutIsStable = async () => {
      try {
        await document.fonts?.ready;
      } catch {
        // fonts API unavailable: fall through to the size-stability check
      }
      const svg = refsRef.current.wordmarkSvgRef.current;
      let lastW = -1;
      let stableFrames = 0;
      for (let i = 0; i < 45 && stableFrames < 4 && !cancelled; i++) {
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        const w = svg?.getBoundingClientRect().width ?? 0;
        stableFrames = w > 0 && Math.abs(w - lastW) < 0.5 ? stableFrames + 1 : 0;
        lastW = w;
      }
      if (!cancelled) timer = setTimeout(play, 60);
    };
    void startWhenLayoutIsStable();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [autoStart, play]);

  useEffect(() => () => {
    if (loopTimerRef.current) clearTimeout(loopTimerRef.current);
    timelineRef.current?.kill();
  }, []);

  return { stage, isCompleted, play, skip };
}
