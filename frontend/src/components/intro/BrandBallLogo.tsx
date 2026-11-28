import React, { createContext, useContext, useEffect, useId, useRef, useState } from 'react';
import {
  HERO_QUAT,
  LANDING_START_QUAT,
  quatFromAxisAngle,
  quatMul,
  quatNormalize,
  quatToInvMat3,
  stepBallPhysics,
  type Quat,
} from './brandBallPhysics.ts';

const BrandLogoContext = createContext<boolean>(true);

export const BrandLogoProvider: React.FC<{
  introCompleted: boolean;
  children: React.ReactNode;
}> = ({ introCompleted, children }) => (
  <BrandLogoContext.Provider value={introCompleted}>
    {children}
  </BrandLogoContext.Provider>
);

export function useBrandLogoReady(): boolean {
  return useContext(BrandLogoContext);
}

const VERT_SRC = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

// Real-time 3D unit-sphere raycast shader:
// - Evaluates exact rotated 3D surface normal p = uInvRot * n_view
// - Splits the sphere via the congruent 3D tennis-ball saddle equation: s = pz - 1.45 * (px^2 - py^2)
//   into two clean solid lobes (dark purple vs black) divided by a uniform geodesic white seam.
const FRAG_SRC = `
  precision highp float;
  varying vec2 vUv;
  uniform mat3 uInvRot;
  uniform float uPixelScale;

  void main() {
    // Centered sphere framing with a crisp, separate hard-edged offset shadow
    vec2 ballCenter = vec2(-0.03, 0.03);
    vec2 shadowCenter = vec2(0.085, -0.085);
    float sphereRadius = 0.85;
    float edgeAA = uPixelScale * 1.35;

    float rShadow = length(vUv - shadowCenter);
    float shadowAlpha = (1.0 - smoothstep(sphereRadius - edgeAA, sphereRadius + edgeAA, rShadow)) * 0.28;

    vec2 ballUv = vUv - ballCenter;
    float rBall = length(ballUv);
    float ballAlpha = 1.0 - smoothstep(sphereRadius - edgeAA, sphereRadius + edgeAA, rBall);

    if (ballAlpha <= 0.001 && shadowAlpha <= 0.001) {
      gl_FragColor = vec4(0.0);
      return;
    }

    vec3 inkCol = vec3(0.035, 0.012, 0.098); // #090319 crisp neobrutalist outline ink
    vec3 shadowCol = vec3(0.04, 0.04, 0.06); // Clean dark neutral offset drop shadow
    vec3 ballCol = inkCol;

    if (ballAlpha > 0.001) {
      float rNorm = rBall / sphereRadius;
      vec2 p2 = ballUv / sphereRadius;
      float z = sqrt(max(0.0, 1.0 - dot(p2, p2)));
      vec3 nView = normalize(vec3(p2.x, p2.y, z));

      // Transform view normal into ball's local 3D rotated coordinate space
      vec3 p = normalize(uInvRot * nView);

      // Congruent interlocking 3D tennis ball seam: f(p) = pz - k * (px^2 - py^2)
      float k = 1.45;
      float s = p.z - k * (p.x * p.x - p.y * p.y);
      vec3 grad = vec3(-2.0 * k * p.x, 2.0 * k * p.y, 1.0);
      vec3 surfGrad = grad - dot(grad, p) * p;
      float seamDist = abs(s) / max(length(surfGrad), 0.001);

      float aa = uPixelScale * 1.15;

      // Clean 2-step cartoon cel shading (zero blurry falloff or jagged highlights)
      vec3 lightDir = normalize(vec3(-0.48, 0.58, 0.72));
      float ndl = dot(nView, lightDir);
      float shadeStep = smoothstep(0.05 - aa * 0.8, 0.05 + aa * 0.8, ndl);

      // Full vibrant brand Pink (#FF2E93) with rich #C31168 cel-shadow band
      vec3 pinkLit    = vec3(1.000, 0.180, 0.576); // #FF2E93
      vec3 pinkShadow = vec3(0.765, 0.067, 0.408); // #C31168
      vec3 lobeCol = mix(pinkShadow, pinkLit, shadeStep);

      // Bold white stripe flanked cleanly by crisp #090319 comic outlines
      float seamHalfW = 0.088;
      float outlineHalfW = seamHalfW + 0.038;

      float seamInkMask = 1.0 - smoothstep(outlineHalfW - aa, outlineHalfW + aa, seamDist);
      float whiteMask = 1.0 - smoothstep(seamHalfW - aa, seamHalfW + aa, seamDist);
      vec3 whiteCol = mix(vec3(0.92, 0.90, 0.95), vec3(1.0), shadeStep);

      vec3 fillCol = mix(lobeCol, inkCol, seamInkMask);
      fillCol = mix(fillCol, whiteCol, whiteMask);

      // Crisp uniform comic outline framing the round ball silhouette
      float borderW = 0.085;
      float borderStart = 1.0 - borderW;
      float aaNorm = edgeAA / sphereRadius;
      float outerInkMask = smoothstep(borderStart - aaNorm, borderStart + aaNorm, rNorm);
      ballCol = mix(fillCol, inkCol, outerInkMask);
    }

    // Premultiplied alpha composite: distinct outlined sphere in front of crisp hard-edge shadow
    vec3 outRgb = ballCol * ballAlpha + shadowCol * shadowAlpha * (1.0 - ballAlpha);
    float outAlpha = ballAlpha + shadowAlpha * (1.0 - ballAlpha);
    gl_FragColor = vec4(clamp(outRgb, 0.0, 1.0), clamp(outAlpha, 0.0, 1.0));
  }
`;

interface BrandBallLogoProps {
  className?: string;
  triggerLandingImpact?: boolean;
}

/**
 * Interactive real-time 3D WebGL tennis ball logo:
 * - Vibrant brand pink (#FF2E93) cel-shaded sphere with bold inked white tennis stripes
 * - True X and Y axis rolling via pointer hover, drag, or click without leaving its anchored slot
 * - Damped harmonic spring squash-and-stretch physics on click or intro landing handoff
 * - Graceful neobrutalist SVG fallback when WebGL is disabled on ultra-constrained browsers
 */
export const BrandBallLogo: React.FC<BrandBallLogoProps> = ({
  className = 'w-6 h-6',
  triggerLandingImpact = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webglUnsupported, setWebglUnsupported] = useState(false);
  const fallbackClipId = useId().replace(/:/g, '') + '-fallback-clip';

  // Physics state kept strictly off React render cycle for 60fps zero-GC performance
  const physRef = useRef({
    q: [...(triggerLandingImpact ? LANDING_START_QUAT : HERO_QUAT)] as Quat,
    wx: 0, // settles strictly onto HERO_QUAT without residual X drift
    wy: triggerLandingImpact ? -6.8 : 0, // brisk landing Y-spin settling onto HERO_QUAT
    squash: triggerLandingImpact ? -0.22 : 0, // impact deformation displacement
    squashV: triggerLandingImpact ? 1.8 : 0,
    dragging: false,
    movedDuringDrag: false,
    lastClientX: 0,
    lastClientY: 0,
    lastHoverX: -1,
    lastHoverY: -1,
    rafId: 0,
    lastTime: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
    });
    if (!gl) {
      setWebglUnsupported(true);
      return;
    }

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uInvRot = gl.getUniformLocation(prog, 'uInvRot');
    const uPixelScale = gl.getUniformLocation(prog, 'uPixelScale');

    let pixelW = 128;

    const syncCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      // Supersample at 5x+ minimum (e.g. 120px-192px GPU buffer) for razor-sharp edges at small UI sizes
      const supersample = Math.max(window.devicePixelRatio || 1, 5);
      const cssSize = Math.max(20, rect.width || 24);
      pixelW = Math.min(256, Math.round(cssSize * supersample));
      if (canvas.width !== pixelW || canvas.height !== pixelW) {
        canvas.width = pixelW;
        canvas.height = pixelW;
      }
      gl.viewport(0, 0, pixelW, pixelW);
    };

    const drawFrame = () => {
      const s = physRef.current;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniformMatrix3fv(uInvRot, false, quatToInvMat3(s.q));
      gl.uniform1f(uPixelScale, 2.0 / Math.max(96, pixelW));
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      // Apply anchored elastic squash-and-stretch in place (never shifts position)
      const sx = 1 + s.squash;
      const sy = 1 - s.squash * 0.85;
      canvas.style.transform = Math.abs(s.squash) > 0.001
        ? `scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`
        : 'scale(1, 1)';
    };

    const startLoop = () => {
      const s = physRef.current;
      if (s.rafId) return;
      s.lastTime = performance.now();

      const tick = (now: number) => {
        const rawDt = (now - s.lastTime) / 1000;
        s.lastTime = now;

        const keepRunning = stepBallPhysics(s, rawDt);
        drawFrame();

        if (keepRunning) {
          s.rafId = requestAnimationFrame(tick);
        } else {
          drawFrame();
          s.rafId = 0;
        }
      };

      s.rafId = requestAnimationFrame(tick);
    };

    syncCanvasSize();
    drawFrame();
    if (triggerLandingImpact) {
      startLoop();
    }

    const ro = new ResizeObserver(() => {
      syncCanvasSize();
      drawFrame();
    });
    ro.observe(canvas);

    const onPointerDown = (e: PointerEvent) => {
      const s = physRef.current;
      s.dragging = true;
      s.movedDuringDrag = false;
      s.lastClientX = e.clientX;
      s.lastClientY = e.clientY;
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // ignore capture error
      }
      startLoop();
    };

    const onDragMove = (e: PointerEvent) => {
      const s = physRef.current;
      if (!s.dragging) return;
      const dx = e.clientX - s.lastClientX;
      const dy = e.clientY - s.lastClientY;
      if (Math.hypot(dx, dy) > 2) s.movedDuringDrag = true;
      s.lastClientX = e.clientX;
      s.lastClientY = e.clientY;

      // Direct interactive X/Y rolling + angular momentum carry
      s.q = quatNormalize(quatMul(quatFromAxisAngle(0, 1, 0, dx * 0.09), s.q));
      s.q = quatNormalize(quatMul(quatFromAxisAngle(1, 0, 0, dy * 0.09), s.q));
      s.wy = Math.max(-18, Math.min(18, dx * 0.85));
      s.wx = Math.max(-18, Math.min(18, dy * 0.85));
      startLoop();
    };

    const onHoverMove = (e: PointerEvent) => {
      const s = physRef.current;
      if (s.dragging) return;
      // Cursor sweep directly over the ball imparts subtle X/Y spin
      if (s.lastHoverX >= 0) {
        const dx = e.clientX - s.lastHoverX;
        const dy = e.clientY - s.lastHoverY;
        s.wy = Math.max(-14, Math.min(14, s.wy + dx * 0.42));
        s.wx = Math.max(-14, Math.min(14, s.wx + dy * 0.42));
        if (Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2) startLoop();
      }
      s.lastHoverX = e.clientX;
      s.lastHoverY = e.clientY;
    };

    const onPointerLeave = () => {
      physRef.current.lastHoverX = -1;
      physRef.current.lastHoverY = -1;
    };

    const onPointerUp = (e: PointerEvent) => {
      const s = physRef.current;
      if (!s.dragging && e.target !== canvas) return;
      const wasDrag = s.movedDuringDrag;
      s.dragging = false;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      if (!wasDrag && e.target === canvas) {
        // Click/poke impact physics in place: elastic squash + 3D spin kick on X & Y
        s.squash = 0.24;
        s.squashV = -2.6;
        s.wy += (Math.random() > 0.5 ? 1 : -1) * 9.5;
        s.wx += (Math.random() > 0.5 ? 1 : -1) * 6.5;
        startLoop();
      }
    };

    const onClick = (e: MouseEvent) => {
      if (physRef.current.movedDuringDrag) {
        e.preventDefault();
        e.stopPropagation();
        physRef.current.movedDuringDrag = false;
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onHoverMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('pointermove', onDragMove);
    window.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('click', onClick, true);

    return () => {
      ro.disconnect();
      if (physRef.current.rafId) cancelAnimationFrame(physRef.current.rafId);
      physRef.current.rafId = 0;
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onHoverMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('pointermove', onDragMove);
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('click', onClick, true);
    };
  }, [triggerLandingImpact]);

  if (webglUnsupported) {
    return (
      <svg
        viewBox="0 0 100 100"
        className={`${className} shrink-0`}
        data-ball-fallback="svg"
        aria-hidden="true"
      >
        <defs>
          <clipPath id={fallbackClipId}>
            <circle cx="48" cy="48" r="40" />
          </clipPath>
        </defs>
        <circle cx="54" cy="54" r="42" fill="#090319" fillOpacity="0.28" />
        <circle cx="48" cy="48" r="42" fill="#FF2E93" />
        <path
          d="M 86 30 A 42 42 0 0 1 28 84 A 42 42 0 0 0 86 30 Z"
          fill="#C31168"
        />
        <g clipPath={`url(#${fallbackClipId})`}>
          <path
            d="M 18 16 C 38 38, 42 62, 24 88"
            fill="none"
            stroke="#090319"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 18 16 C 38 38, 42 62, 24 88"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="7"
            strokeLinecap="round"
          />
        </g>
        <circle cx="48" cy="48" r="40.5" fill="none" stroke="#090319" strokeWidth="4" />
      </svg>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      className={`${className} touch-none cursor-grab active:cursor-grabbing`}
      style={{
        display: 'block',
        transformOrigin: 'center center',
      }}
      aria-hidden="true"
    />
  );
};

interface BrandBadgeMarkProps {
  sizeClass?: string;
  roundedClass?: string;
  ballClass?: string;
}

/**
 * Target slot rendered in Sidebar (expanded & collapsed) and mobile header. Shows the static 'H'
 * box while the intro plays; once the ball lands, the purple square vanishes and the true-3D
 * interactive ball becomes the standalone logo.
 */
export const BrandBadgeMark: React.FC<BrandBadgeMarkProps> = ({
  sizeClass = 'w-6 h-6',
  roundedClass = 'rounded-[5px]',
  ballClass = 'w-6 h-6',
}) => {
  const introCompleted = useBrandLogoReady();

  if (introCompleted) {
    return (
      <div
        data-rally-brand-slot
        className={`${sizeClass} flex items-center justify-center flex-shrink-0`}
      >
        <BrandBallLogo className={ballClass} />
      </div>
    );
  }

  return (
    <div
      data-rally-brand-slot
      data-brand-slot-box
      aria-hidden="true"
      className={`${sizeClass} ${roundedClass} bg-[#DECAFF] flex items-center justify-center flex-shrink-0 text-[#18181B] font-bold text-xs leading-none`}
    >
      <span data-brand-placeholder-h>H</span>
    </div>
  );
};
