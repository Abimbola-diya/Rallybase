import React, { useEffect, useRef } from 'react';

interface ThinkingFaceSearchIconProps {
  className?: string;
}

interface FacePose {
  /** Whole inner face offset and tilt (degrees) around (50, 49) */
  faceX: number;
  faceY: number;
  faceRot: number;
  /** Connected inner eyebrow + right-facing nose: [x0,y0, cx1,cy1, cx2,cy2, bridgeX,bridgeY, tipX,tipY, baseX,baseY] */
  nose: readonly [number, number, number, number, number, number, number, number, number, number, number, number];
  /** Free outer eyebrow Bezier curve: [x0,y0, cx1,cy1, cx2,cy2, x1,y1] */
  outerBrow: readonly [number, number, number, number, number, number, number, number];
  /** Back (left) eye ellipse [cx, cy, rx, ry] */
  eyeBack: readonly [number, number, number, number];
  /** Front (nose-side right) eye ellipse [cx, cy, rx, ry] */
  eyeFront: readonly [number, number, number, number];
}

interface KeyframeStop {
  t: number;
  pose: FacePose;
}

const LOOP_SECONDS = 8.6;

/**
 * Hand-tuned 8.6s expressive pose choreography facing right:
 * neutral look-right -> upward ponder -> quick blink -> wide horizontal scan ->
 * raised-brow inquisitive squint (clear eye-to-brow gap) -> perked "aha" lift ->
 * down-right glance at cards -> soft blink -> settle.
 */
const POSES = {
  neutral: {
    faceX: 0,
    faceY: 0,
    faceRot: 0,
    nose: [29, 36.5, 34, 27, 44, 26.5, 48, 33, 62.5, 65.5, 47.5, 67],
    outerBrow: [54, 30.5, 59.5, 25, 67, 26.5, 71, 33.5],
    eyeBack: [41, 43.5, 4.6, 4.7],
    eyeFront: [60.5, 41.5, 4.5, 4.6],
  },
  ponderUp: {
    faceX: 0.5,
    faceY: -0.5,
    faceRot: -15,
    nose: [29.5, 37.5, 34, 26.5, 44.5, 26, 48.5, 33, 63, 65, 48, 66.5],
    outerBrow: [53.5, 28, 59, 19.5, 68, 20.5, 73, 28],
    eyeBack: [42, 40.5, 4.3, 5.1],
    eyeFront: [62, 38, 4.2, 5.0],
  },
  blinkUp: {
    faceX: 0.5,
    faceY: 0.5,
    faceRot: -12,
    nose: [29.5, 38.5, 34.5, 29, 44.5, 28.5, 48.5, 34.5, 62.5, 65.5, 48, 67],
    outerBrow: [54, 32, 60, 27, 67.5, 27.5, 72, 33.5],
    eyeBack: [40.5, 42.5, 5.4, 1.0],
    eyeFront: [61.5, 40, 5.3, 1.0],
  },
  scanRight: {
    faceX: 1.5,
    faceY: 0,
    faceRot: -6,
    nose: [29, 36.5, 34, 27, 44.5, 26.5, 48.5, 33, 63, 65.5, 48, 67],
    outerBrow: [54, 29, 60, 22, 68, 23, 73.5, 30.5],
    eyeBack: [44, 42.5, 4.4, 4.9],
    eyeFront: [64.5, 40.5, 4.3, 4.8],
  },
  inquisitiveWave: {
    faceX: 0,
    faceY: 0.5,
    faceRot: -8,
    nose: [28.5, 36, 33.5, 24, 44.5, 23.5, 48.5, 31.5, 62, 65.5, 47, 67],
    outerBrow: [54.5, 31.5, 60, 29.5, 68, 25.5, 73.5, 29.5],
    eyeBack: [41.5, 44, 4.5, 4.8],
    eyeFront: [59, 41.5, 4.3, 5.0],
  },
  ahaPerk: {
    faceX: 1,
    faceY: -0.5,
    faceRot: -11,
    nose: [29.5, 36, 34, 24.5, 44.5, 24, 48.5, 32, 63, 65, 48, 66.5],
    outerBrow: [53.5, 27.5, 59.5, 19, 69, 19.5, 74, 26.5],
    eyeBack: [43, 41.5, 4.7, 5.2],
    eyeFront: [63, 39, 4.6, 5.1],
  },
  glanceDown: {
    faceX: 1.5,
    faceY: 1.5,
    faceRot: 6,
    nose: [29, 36.5, 34, 27.5, 44, 27, 48, 33.5, 63, 66, 48, 67.5],
    outerBrow: [54, 31.5, 60, 27, 67.5, 28, 71.5, 34],
    eyeBack: [43, 47, 4.6, 4.6],
    eyeFront: [63, 45, 4.5, 4.5],
  },
  blinkSettle: {
    faceX: 0.5,
    faceY: 0.5,
    faceRot: 2,
    nose: [29, 38, 34, 29, 44, 28.5, 48, 34.5, 62.5, 66, 47.5, 67.5],
    outerBrow: [54, 33, 59.5, 28.5, 67, 29, 71.5, 34.5],
    eyeBack: [41, 44, 5.4, 1.0],
    eyeFront: [60.5, 42, 5.3, 1.0],
  },
} satisfies Record<string, FacePose>;

const TIMELINE: readonly KeyframeStop[] = [
  { t: 0.0, pose: POSES.neutral },
  { t: 0.75, pose: POSES.neutral },
  { t: 1.35, pose: POSES.ponderUp },
  { t: 2.25, pose: POSES.ponderUp },
  { t: 2.42, pose: POSES.blinkUp },
  { t: 2.6, pose: POSES.scanRight },
  { t: 3.35, pose: POSES.scanRight },
  { t: 3.9, pose: POSES.inquisitiveWave },
  { t: 4.85, pose: POSES.inquisitiveWave },
  { t: 5.4, pose: POSES.ahaPerk },
  { t: 6.25, pose: POSES.ahaPerk },
  { t: 6.85, pose: POSES.glanceDown },
  { t: 7.55, pose: POSES.glanceDown },
  { t: 7.72, pose: POSES.blinkSettle },
  { t: 7.95, pose: POSES.neutral },
  { t: LOOP_SECONDS, pose: POSES.neutral },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpTuple<T extends readonly number[]>(a: T, b: T, t: number): number[] {
  return a.map((val, idx) => lerp(val, b[idx], t));
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function samplePose(sec: number): FacePose {
  const wrapped = ((sec % LOOP_SECONDS) + LOOP_SECONDS) % LOOP_SECONDS;
  for (let i = 0; i < TIMELINE.length - 1; i++) {
    const start = TIMELINE[i];
    const end = TIMELINE[i + 1];
    if (wrapped >= start.t && wrapped <= end.t) {
      const span = end.t - start.t;
      const u = span > 0 ? easeInOutCubic((wrapped - start.t) / span) : 0;
      const a = start.pose;
      const b = end.pose;
      return {
        faceX: lerp(a.faceX, b.faceX, u),
        faceY: lerp(a.faceY, b.faceY, u),
        faceRot: lerp(a.faceRot, b.faceRot, u),
        nose: lerpTuple(a.nose, b.nose, u) as unknown as FacePose['nose'],
        outerBrow: lerpTuple(a.outerBrow, b.outerBrow, u) as unknown as FacePose['outerBrow'],
        eyeBack: lerpTuple(a.eyeBack, b.eyeBack, u) as unknown as FacePose['eyeBack'],
        eyeFront: lerpTuple(a.eyeFront, b.eyeFront, u) as unknown as FacePose['eyeFront'],
      };
    }
  }
  return POSES.neutral;
}

function formatNosePath(n: FacePose['nose']): string {
  return `M${n[0].toFixed(2)} ${n[1].toFixed(2)}C${n[2].toFixed(2)} ${n[3].toFixed(2)} ${n[4].toFixed(2)} ${n[5].toFixed(2)} ${n[6].toFixed(2)} ${n[7].toFixed(2)}L${n[8].toFixed(2)} ${n[9].toFixed(2)}L${n[10].toFixed(2)} ${n[11].toFixed(2)}`;
}

function formatBrowPath(b: FacePose['outerBrow']): string {
  return `M${b[0].toFixed(2)} ${b[1].toFixed(2)}C${b[2].toFixed(2)} ${b[3].toFixed(2)} ${b[4].toFixed(2)} ${b[5].toFixed(2)} ${b[6].toFixed(2)} ${b[7].toFixed(2)}`;
}

/**
 * Animated ink-drawn thinking face facing right for the discover search bar.
 * Morphs Bezier eyebrow arches, nose tilt, and dual ellipses directly in RAF
 * without CSS re-renders so eye/eyelid motion stays fluid and varied.
 */
export const ThinkingFaceSearchIcon: React.FC<ThinkingFaceSearchIconProps> = ({
  className = 'w-9 h-9 sm:w-[40px] sm:h-[40px]',
}) => {
  const faceRef = useRef<SVGGElement>(null);
  const noseRef = useRef<SVGPathElement>(null);
  const outerBrowRef = useRef<SVGPathElement>(null);
  const eyeBackRef = useRef<SVGEllipseElement>(null);
  const eyeFrontRef = useRef<SVGEllipseElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    let rafId = 0;
    const startMs = performance.now();

    const applyPose = (p: FacePose) => {
      faceRef.current?.setAttribute(
        'transform',
        `translate(${p.faceX.toFixed(2)} ${p.faceY.toFixed(2)}) rotate(${p.faceRot.toFixed(2)} 50 49)`,
      );
      noseRef.current?.setAttribute('d', formatNosePath(p.nose));
      outerBrowRef.current?.setAttribute('d', formatBrowPath(p.outerBrow));

      if (eyeBackRef.current) {
        eyeBackRef.current.setAttribute('cx', p.eyeBack[0].toFixed(2));
        eyeBackRef.current.setAttribute('cy', p.eyeBack[1].toFixed(2));
        eyeBackRef.current.setAttribute('rx', p.eyeBack[2].toFixed(2));
        eyeBackRef.current.setAttribute('ry', p.eyeBack[3].toFixed(2));
      }
      if (eyeFrontRef.current) {
        eyeFrontRef.current.setAttribute('cx', p.eyeFront[0].toFixed(2));
        eyeFrontRef.current.setAttribute('cy', p.eyeFront[1].toFixed(2));
        eyeFrontRef.current.setAttribute('rx', p.eyeFront[2].toFixed(2));
        eyeFrontRef.current.setAttribute('ry', p.eyeFront[3].toFixed(2));
      }
    };

    const tick = (nowMs: number) => {
      applyPose(samplePose((nowMs - startMs) / 1000));
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const init = POSES.neutral;

  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle
        cx="50"
        cy="50"
        r="46"
        fill="white"
        stroke="#09090B"
        strokeWidth="5"
      />
      <g ref={faceRef}>
        <path
          ref={noseRef}
          d={formatNosePath(init.nose)}
          stroke="#09090B"
          strokeWidth="4.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          ref={outerBrowRef}
          d={formatBrowPath(init.outerBrow)}
          stroke="#09090B"
          strokeWidth="4.8"
          strokeLinecap="round"
        />
        <ellipse
          ref={eyeBackRef}
          cx={init.eyeBack[0]}
          cy={init.eyeBack[1]}
          rx={init.eyeBack[2]}
          ry={init.eyeBack[3]}
          fill="#09090B"
        />
        <ellipse
          ref={eyeFrontRef}
          cx={init.eyeFront[0]}
          cy={init.eyeFront[1]}
          rx={init.eyeFront[2]}
          ry={init.eyeFront[3]}
          fill="#09090B"
        />
      </g>
    </svg>
  );
};
