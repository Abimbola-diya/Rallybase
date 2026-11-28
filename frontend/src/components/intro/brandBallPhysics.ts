// Pure quaternion and damped-spring physics shared between BrandBallLogo and deterministic Node tests.
export type Quat = [number, number, number, number];

export interface BallPhysicsStepState {
  q: Quat;
  wx: number;
  wy: number;
  squash: number;
  squashV: number;
  dragging: boolean;
}

export const BALL_SPRING_K = 240;
export const BALL_SPRING_DAMPING = 14;
export const BALL_SPIN_DECAY = 3.4;
export const BALL_MAX_DT = 0.033;
export const BALL_MIN_DT = 0.001;

export function quatFromAxisAngle(ax: number, ay: number, az: number, angle: number): Quat {
  const half = angle * 0.5;
  const s = Math.sin(half);
  return [ax * s, ay * s, az * s, Math.cos(half)];
}

export function quatMul(a: Quat, b: Quat): Quat {
  const [ax, ay, az, aw] = a;
  const [bx, by, bz, bw] = b;
  return [
    aw * bx + ax * bw + ay * bz - az * by,
    aw * by - ax * bz + ay * bw + az * bx,
    aw * bz + ax * by - ay * bx + az * bw,
    aw * bw - ax * bx - ay * by - az * bz,
  ];
}

export function quatNormalize(q: Quat): Quat {
  const len = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  return [q[0] / len, q[1] / len, q[2] / len, q[3] / len];
}

/** Inverse rotation 3x3 matrix (transpose of rotation matrix for unit quaternion). */
export function quatToInvMat3(q: Quat): Float32Array {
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

export function quatAngularDistance(a: Quat, b: Quat): number {
  const dot = Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]);
  return 2 * Math.acos(Math.min(1, dot));
}

// Hero orientation framing the classic curved white seam cleanly across the front of the full-pink ball
export const HERO_QUAT: Quat = quatNormalize(
  quatMul(
    quatFromAxisAngle(0, 0, 1, 0.52),
    quatMul(
      quatFromAxisAngle(1, 0, 0, 0.42),
      quatFromAxisAngle(0, 1, 0, -0.36)
    )
  )
);

// Pre-wind landing rotation along Y so damped spin settles cleanly onto HERO_QUAT
export const LANDING_START_QUAT: Quat = quatNormalize(
  quatMul(quatFromAxisAngle(0, 1, 0, 2.0), HERO_QUAT)
);

/**
 * Advances one simulation step and returns whether another animation frame is needed.
 */
export function stepBallPhysics(s: BallPhysicsStepState, rawDtSeconds: number): boolean {
  const dt = Math.min(BALL_MAX_DT, Math.max(BALL_MIN_DT, rawDtSeconds));

  if (Math.abs(s.wx) > 0.005) {
    s.q = quatNormalize(quatMul(quatFromAxisAngle(1, 0, 0, s.wx * dt), s.q));
  }
  if (Math.abs(s.wy) > 0.005) {
    s.q = quatNormalize(quatMul(quatFromAxisAngle(0, 1, 0, s.wy * dt), s.q));
  }

  const spinDamp = Math.exp(-BALL_SPIN_DECAY * dt);
  s.wx *= spinDamp;
  s.wy *= spinDamp;

  const acc = -BALL_SPRING_K * s.squash - BALL_SPRING_DAMPING * s.squashV;
  s.squashV += acc * dt;
  s.squash += s.squashV * dt;

  const spinning = Math.abs(s.wx) > 0.02 || Math.abs(s.wy) > 0.02;
  const bouncing = Math.abs(s.squash) > 0.002 || Math.abs(s.squashV) > 0.01;

  if (spinning || bouncing || s.dragging) {
    return true;
  }

  s.wx = 0;
  s.wy = 0;
  s.squash = 0;
  s.squashV = 0;
  return false;
}
