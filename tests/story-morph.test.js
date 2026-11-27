import assert from 'node:assert/strict';
import test from 'node:test';

import { computeArcProgress, computeStageTransforms, morphEase } from '../src/js/storyMorph.js';

test('morphEase es continua, acotada en [0, 1] y estrictamente creciente', () => {
  assert.equal(morphEase(-0.5), 0);
  assert.equal(morphEase(0), 0);
  assert.equal(morphEase(0.5), 0.5);
  assert.equal(morphEase(1), 1);
  assert.equal(morphEase(1.8), 1);

  let prev = -1;
  for (let i = 0; i <= 100; i += 1) {
    const val = morphEase(i / 100);
    assert.ok(val > prev, `morphEase debe crecer en paso ${i}`);
    prev = val;
  }
});

test('computeArcProgress normaliza y limita el progreso estrictamente al rango 00→03', () => {
  const centers = [400, 1200, 2000, 2800];
  assert.equal(computeArcProgress(100, centers), 0);
  assert.equal(computeArcProgress(400, centers), 0);
  assert.equal(computeArcProgress(800, centers), 0.5);
  assert.equal(computeArcProgress(1200, centers), 1);
  assert.equal(computeArcProgress(1600, centers), 1.5);
  assert.equal(computeArcProgress(2000, centers), 2);
  assert.equal(computeArcProgress(2400, centers), 2.5);
  assert.equal(computeArcProgress(2800, centers), 3);
  assert.equal(computeArcProgress(4200, centers), 3);
});

test('computeStageTransforms mantiene cada ilustración erguida en 0, 1, 2 y 3', () => {
  [0, 1, 2, 3].forEach((stage) => {
    const state = computeStageTransforms(stage);
    assert.equal(state.activeIndex, stage);
    state.items.forEach((item, idx) => {
      if (idx === stage) {
        assert.equal(item.visible, true);
        assert.equal(item.interactive, true);
        assert.equal(item.opacity, 1);
        assert.equal(item.rotY, 0);
        assert.equal(item.scale, 1);
      } else {
        assert.equal(item.visible, false);
        assert.equal(item.opacity, 0);
      }
    });
  });
});

test('computeStageTransforms realiza el relevo 3D continuo en 0.5, 1.5 y 2.5 sin saltos', () => {
  [0, 1, 2].forEach((seg) => {
    const mid = computeStageTransforms(seg + 0.5);
    assert.equal(mid.items[seg].rotY, 90);
    assert.equal(mid.items[seg + 1].rotY, -90);
    assert.ok(mid.aura.pulse > 0.99);

    // Continuidad a través de la frontera seg + 1
    const before = computeStageTransforms(seg + 0.9999);
    const after = computeStageTransforms(Math.min(3, seg + 1.0001));
    assert.ok(Math.abs(before.items[seg + 1].opacity - after.items[seg + 1].opacity) < 0.01);
    assert.ok(Math.abs(before.items[seg + 1].rotY - after.items[seg + 1].rotY) < 0.5);
  });
});
