import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HERO_QUAT,
  LANDING_START_QUAT,
  quatAngularDistance,
  quatToInvMat3,
  stepBallPhysics,
  type BallPhysicsStepState,
} from '../src/components/intro/brandBallPhysics.ts';

function runUntilIdle(state: BallPhysicsStepState, frameDt: number, maxFrames = 600) {
  let frames = 0;
  let active = true;
  let maxAbsSquash = Math.abs(state.squash);
  let maxNormDrift = 0;

  while (active && frames < maxFrames) {
    active = stepBallPhysics(state, frameDt);
    frames += 1;
    maxAbsSquash = Math.max(maxAbsSquash, Math.abs(state.squash));
    const norm = Math.hypot(state.q[0], state.q[1], state.q[2], state.q[3]);
    maxNormDrift = Math.max(maxNormDrift, Math.abs(1 - norm));
    assert.ok(Number.isFinite(state.squash), 'squash must stay finite');
    assert.ok(Number.isFinite(state.squashV), 'squashV must stay finite');
    assert.ok(Number.isFinite(norm), 'quaternion norm must stay finite');
  }

  return { frames, settled: !active, maxAbsSquash, maxNormDrift };
}

test('landing impact spin converges cleanly to HERO_QUAT at 60fps and stops rAF', () => {
  const state: BallPhysicsStepState = {
    q: [...LANDING_START_QUAT],
    wx: 0,
    wy: -6.8,
    squash: -0.22,
    squashV: 1.8,
    dragging: false,
  };

  const res = runUntilIdle(state, 1 / 60);
  const angleErrorDeg = (quatAngularDistance(state.q, HERO_QUAT) * 180) / Math.PI;

  assert.equal(res.settled, true, 'physics loop must settle and stop rAF');
  assert.ok(res.frames < 150, `expected <= 150 frames (~2.5s), got ${res.frames}`);
  assert.ok(angleErrorDeg < 4.5, `expected landing settle within 4.5deg of HERO_QUAT, got ${angleErrorDeg.toFixed(2)}deg`);
  assert.ok(res.maxNormDrift < 1e-6, `expected unit quaternion norm drift < 1e-6, got ${res.maxNormDrift}`);
  assert.equal(state.squash, 0);
  assert.equal(state.wx, 0);
  assert.equal(state.wy, 0);
});

test('low-end 15fps stutter (dt=0.08s clamped to 0.033s) remains bounded and converges', () => {
  const state: BallPhysicsStepState = {
    q: [...HERO_QUAT],
    wx: 12,
    wy: -18,
    squash: 0.24,
    squashV: -2.6,
    dragging: false,
  };

  const res = runUntilIdle(state, 0.08, 300);
  assert.equal(res.settled, true, 'must settle cleanly even under severe 15fps frame spikes');
  assert.ok(res.maxAbsSquash < 0.45, `spring must not explode under clamped dt; max squash=${res.maxAbsSquash}`);
  assert.ok(res.frames < 100, `expected < 100 stutter steps to settle, got ${res.frames}`);
});

test('quatToInvMat3 outputs orthogonal unit 3x3 matrix for WebGL uniform', () => {
  const m = quatToInvMat3(HERO_QUAT);
  assert.equal(m.length, 9);
  const det =
    m[0] * (m[4] * m[8] - m[5] * m[7]) -
    m[1] * (m[3] * m[8] - m[5] * m[6]) +
    m[2] * (m[3] * m[7] - m[4] * m[6]);
  assert.ok(Math.abs(det - 1) < 1e-5, `expected determinant ~1, got ${det}`);
});
