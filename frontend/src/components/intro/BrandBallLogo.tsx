import React, { createContext, useContext, useEffect, useRef } from 'react';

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
    float r2 = dot(vUv, vUv);
    float r = sqrt(r2);

    // Analytic outer circle anti-aliasing
    float sphereRadius = 0.94;
    float edgeAlpha = 1.0 - smoothstep(sphereRadius - uPixelScale * 1.4, sphereRadius + uPixelScale * 1.4, r);
    if (edgeAlpha <= 0.001) {
      gl_FragColor = vec4(0.0);
      return;
    }

    vec2 p2 = vUv / sphereRadius;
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

    // Crisp analytic anti-aliasing width scaled cleanly in radians
    float aa = uPixelScale * 1.05;
    float seamHalfW = 0.072;

    // Two distinct solid lobe colors using exact brand hexes: #FF2E93 (pink) and #090319 (black)
    vec3 pinkLobe  = vec3(1.000, 0.180, 0.576); // #FF2E93
    vec3 blackLobe = vec3(0.035, 0.012, 0.098); // #090319
    float lobeMask = smoothstep(-aa * 0.6, aa * 0.6, s);
    vec3 baseAlbedo = mix(blackLobe, pinkLobe, lobeMask);

    // Subtle recessed groove right alongside the white stripe
    float grooveMask = smoothstep(seamHalfW + 0.024, seamHalfW, seamDist);
    baseAlbedo *= mix(1.0, 0.52, grooveMask);

    // Crisp white seam inlaid cleanly between the two lobes
    float whiteMask = 1.0 - smoothstep(seamHalfW - aa, seamHalfW + aa, seamDist);
    vec3 albedo = mix(baseAlbedo, vec3(0.99, 0.99, 1.0), whiteMask);

    // Studio 3D lighting in view space (key light upper-left, wrap diffuse, satin specular, subtle rim)
    vec3 lightDir = normalize(vec3(-0.52, 0.62, 0.78));
    vec3 viewDir = vec3(0.0, 0.0, 1.0);
    vec3 halfVec = normalize(lightDir + viewDir);

    float ndl = dot(nView, lightDir);
    float wrapDiff = clamp((ndl + 0.38) / 1.38, 0.0, 1.0);
    float diffuse = 0.34 + 0.76 * pow(wrapDiff, 1.15);

    // Tight crisp satin specular highlight
    float spec = pow(max(dot(nView, halfVec), 0.0), 46.0) * 0.34;

    // Subtle pink-tinted rim bounce separating the dark black lobe cleanly from light backgrounds
    vec3 rimDir = normalize(vec3(0.65, -0.58, 0.18));
    float fresnel = pow(1.0 - max(nView.z, 0.0), 3.0);
    float rim = fresnel * max(dot(nView, rimDir), 0.0) * 0.32;

    vec3 lit = albedo * diffuse + vec3(1.0) * spec + vec3(1.0, 0.42, 0.72) * rim;
    lit *= mix(0.76, 1.0, smoothstep(0.0, 0.32, nView.z));

    gl_FragColor = vec4(clamp(lit, 0.0, 1.0) * edgeAlpha, edgeAlpha);
  }
`;

// Quaternion utilities [x, y, z, w]
type Quat = [number, number, number, number];

function quatFromAxisAngle(ax: number, ay: number, az: number, angle: number): Quat {
  const half = angle * 0.5;
  const s = Math.sin(half);
  return [ax * s, ay * s, az * s, Math.cos(half)];
}

function quatMul(a: Quat, b: Quat): Quat {
  const [ax, ay, az, aw] = a;
  const [bx, by, bz, bw] = b;
  return [
    aw * bx + ax * bw + ay * bz - az * by,
    aw * by - ax * bz + ay * bw + az * bx,
    aw * bz + ax * by - ay * bx + az * bw,
    aw * bw - ax * bx - ay * by - az * bz,
  ];
}

function quatNormalize(q: Quat): Quat {
  const len = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  return [q[0] / len, q[1] / len, q[2] / len, q[3] / len];
}

/** Inverse rotation 3x3 matrix (transpose of rotation matrix for unit quaternion). */
function quatToInvMat3(q: Quat): Float32Array {
  const [x, y, z, w] = q;
  const x2 = x + x, y2 = y + y, z2 = z + z;
  const xx = x * x2, xy = x * y2, xz = x * z2;
  const yy = y * y2, yz = y * z2, zz = z * z2;
  const wx = w * x2, wy = w * y2, wz = w * z2;

  // Column-major transpose of standard rotation matrix
  return new Float32Array([
    1 - (yy + zz), xy - wz,       xz + wy,
    xy + wz,       1 - (xx + zz), yz - wx,
    xz - wy,       yz + wx,       1 - (xx + yy),
  ]);
}

// Initial orientation framing both Pink (#FF2E93) and Black (#090319) lobes balanced across the front
const INITIAL_QUAT: Quat = quatNormalize(
  quatMul(
    quatFromAxisAngle(0, 0, 1, 0.78),
    quatMul(
      quatFromAxisAngle(1, 0, 0, 0.38),
      quatFromAxisAngle(0, 1, 0, -0.28)
    )
  )
);

interface BrandBallLogoProps {
  className?: string;
  triggerLandingImpact?: boolean;
}

/**
 * Interactive real-time 3D WebGL tennis ball logo:
 * - Two solid interlocking lobes (dark purple & black) split cleanly by white seams
 * - True X and Y axis rolling via pointer hover, drag, or click without leaving its anchored slot
 * - Damped harmonic spring squash-and-stretch physics on click or intro landing handoff
 */
export const BrandBallLogo: React.FC<BrandBallLogoProps> = ({
  className = 'w-6 h-6',
  triggerLandingImpact = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Physics state kept strictly off React render cycle for 60fps zero-GC performance
  const physRef = useRef({
    q: [...INITIAL_QUAT] as Quat,
    wx: triggerLandingImpact ? 4.2 : 0, // angular vel around X (vertical roll)
    wy: triggerLandingImpact ? -6.8 : 0, // angular vel around Y (horizontal roll)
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
    if (!gl) return;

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
        const dt = Math.min(0.033, Math.max(0.001, (now - s.lastTime) / 1000));
        s.lastTime = now;

        // Apply X and Y angular velocities into the 3D quaternion
        if (Math.abs(s.wx) > 0.005) {
          s.q = quatNormalize(quatMul(quatFromAxisAngle(1, 0, 0, s.wx * dt), s.q));
        }
        if (Math.abs(s.wy) > 0.005) {
          s.q = quatNormalize(quatMul(quatFromAxisAngle(0, 1, 0, s.wy * dt), s.q));
        }

        // Smooth rotational friction
        const spinDamp = Math.exp(-3.4 * dt);
        s.wx *= spinDamp;
        s.wy *= spinDamp;

        // Damped harmonic spring for impact physics in place
        const kSpring = 240;
        const cDamp = 14;
        const acc = -kSpring * s.squash - cDamp * s.squashV;
        s.squashV += acc * dt;
        s.squash += s.squashV * dt;

        drawFrame();

        const spinning = Math.abs(s.wx) > 0.02 || Math.abs(s.wy) > 0.02;
        const bouncing = Math.abs(s.squash) > 0.002 || Math.abs(s.squashV) > 0.01;
        if (spinning || bouncing || s.dragging) {
          s.rafId = requestAnimationFrame(tick);
        } else {
          s.wx = 0;
          s.wy = 0;
          s.squash = 0;
          s.squashV = 0;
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
