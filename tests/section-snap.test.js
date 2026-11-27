import assert from 'node:assert/strict';
import test from 'node:test';

import {
  createScrollIntentTracker,
  easeInOutCubic,
  normalizeWheelDelta,
  resolveSectionTarget,
} from '../src/js/sectionSnap.js';

test('normalizeWheelDelta convierte líneas, páginas y píxeles de forma consistente', () => {
  assert.equal(normalizeWheelDelta(100, 0, 900), 100);
  assert.equal(normalizeWheelDelta(3, 1, 900), 96);
  assert.equal(normalizeWheelDelta(1, 2, 1000), 800);
  assert.equal(normalizeWheelDelta(Number.NaN, 0, 900), 0);
});

test('createScrollIntentTracker evita disparos por toques leves y exige umbral intencional', () => {
  const tracker = createScrollIntentTracker({ threshold: 150, decayMs: 320, inertiaGapMs: 120 });

  // Un toque leve o un solo tick accidental (100px) no debe disparar de inmediato
  assert.equal(tracker.push(40, 100).trigger, 0);
  assert.equal(tracker.push(60, 140).trigger, 0);

  // Pausa mayor a decayMs reinicia la intención acumulada
  assert.equal(tracker.push(100, 600).trigger, 0);

  // Segundo impulso cercano completa el umbral y dispara exactamente +1
  assert.equal(tracker.push(80, 660).trigger, 1);
});

test('createScrollIntentTracker filtra cola de inercia de touchpad y evita doble salto', () => {
  const tracker = createScrollIntentTracker({ threshold: 150, decayMs: 320, inertiaGapMs: 120 });

  // Primer gesto intencional
  assert.equal(tracker.push(160, 100).trigger, 1);
  tracker.lock(1100);

  // Eventos durante animación/bloqueo se absorben
  assert.equal(tracker.push(90, 500).trigger, 0);
  assert.equal(tracker.push(60, 1050).trigger, 0);

  // Cola de inercia decreciente justo tras desbloquear NO dispara segundo salto
  assert.equal(tracker.push(45, 1120).trigger, 0);
  assert.equal(tracker.push(35, 1150).trigger, 0);
  assert.equal(tracker.push(25, 1180).trigger, 0);
  assert.equal(tracker.push(15, 1210).trigger, 0);

  // Tras pausa breve (>= inertiaGapMs), un nuevo gesto intencional sí dispara +1
  assert.equal(tracker.push(160, 1400).trigger, 1);
});

test('createScrollIntentTracker reinicia si el usuario cambia de dirección', () => {
  const tracker = createScrollIntentTracker({ threshold: 150, decayMs: 320, inertiaGapMs: 120 });

  assert.equal(tracker.push(120, 100).trigger, 0);
  // Cambio a scroll hacia arriba limpia la acumulación previa
  assert.equal(tracker.push(-80, 140).trigger, 0);
  assert.equal(tracker.push(-90, 180).trigger, -1);
});

test('resolveSectionTarget avanza y retrocede estrictamente sección a sección (00↔01↔02↔03→04)', () => {
  assert.equal(resolveSectionTarget(0, -1), null);
  assert.equal(resolveSectionTarget(0, 1), 1);
  assert.equal(resolveSectionTarget(1, 1), 2);
  assert.equal(resolveSectionTarget(2, 1), 3);
  assert.equal(resolveSectionTarget(3, 1), 4);
  assert.equal(resolveSectionTarget(4, 1), null);

  assert.equal(resolveSectionTarget(3, -1), 2);
  assert.equal(resolveSectionTarget(2, -1), 1);
  assert.equal(resolveSectionTarget(1, -1), 0);
});

test('easeInOutCubic inicia en 0, cruza 0.5 en el centro y termina en 1', () => {
  assert.equal(easeInOutCubic(0), 0);
  assert.equal(easeInOutCubic(0.5), 0.5);
  assert.equal(easeInOutCubic(1), 1);
});
