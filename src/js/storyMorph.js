const MIN_MORPH_WIDTH = 701;
const MIN_MORPH_HEIGHT = 540;

const AURA_PALETTE = [
  // 00: Inicio (--paper)
  { stroke: [215, 164, 188, 0.72], glow: [214, 7, 101, 0.18] },
  // 01: Organiza (--blush)
  { stroke: [144, 4, 84, 0.34], glow: [144, 4, 84, 0.17] },
  // 02: Celebra (--wine)
  { stroke: [255, 154, 80, 0.58], glow: [255, 154, 80, 0.28] },
  // 03: Recuerda (--peach)
  { stroke: [184, 59, 11, 0.38], glow: [253, 100, 23, 0.2] },
];

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function smootherstep(t) {
  const x = clamp(t, 0, 1);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

/**
 * Curva continua C1 estrictamente creciente en [0, 1]:
 * desacelera suavemente en los centros de sección para mantener legibilidad
 * y acelera con naturalidad durante el giro 3D de transformación.
 */
export function morphEase(t) {
  const x = clamp(t, 0, 1);
  return 0.22 * x + 0.78 * smootherstep(x);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpRgba(c1, c2, t) {
  const r = Math.round(lerp(c1[0], c2[0], t));
  const g = Math.round(lerp(c1[1], c2[1], t));
  const b = Math.round(lerp(c1[2], c2[2], t));
  const a = lerp(c1[3], c2[3], t).toFixed(3);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

/**
 * Normaliza la posición del punto de anclaje dentro del arco 00→03
 * al intervalo continuo [0, 3], estrictamente acotado a las 4 secciones.
 */
export function computeArcProgress(pinInArc, slotCenters) {
  if (!Array.isArray(slotCenters) || slotCenters.length < 2) return 0;
  const lastIdx = slotCenters.length - 1;
  if (pinInArc <= slotCenters[0]) return 0;
  if (pinInArc >= slotCenters[lastIdx]) return lastIdx;

  for (let k = 0; k < lastIdx; k += 1) {
    const start = slotCenters[k];
    const end = slotCenters[k + 1];
    if (pinInArc <= end) {
      const span = Math.max(1, end - start);
      return k + clamp((pinInArc - start) / span, 0, 1);
    }
  }
  return lastIdx;
}

/**
 * Calcula las transformaciones 3D sincronizadas para las 4 etapas (00→01→02→03)
 * y el halo orbital compartido a partir del progreso continuo u ∈ [0, 3].
 */
export function computeStageTransforms(rawU) {
  const u = clamp(rawU, 0, 3);
  const segment = Math.min(2, Math.floor(u));
  const localT = clamp(u - segment, 0, 1);
  const eased = morphEase(localT);
  const spinPeak = Math.sin(Math.PI * eased);
  const activeIndex = eased < 0.5 ? segment : segment + 1;

  const items = [0, 1, 2, 3].map((index) => {
    if (index === segment) {
      const visible = eased <= 0.515;
      const opacity = eased <= 0.36 ? 1 : clamp(1 - (eased - 0.36) / 0.145, 0, 1);
      return {
        index,
        visible,
        interactive: eased < 0.28,
        opacity,
        rotY: eased * 180,
        rotX: 7 * spinPeak,
        rotZ: -9 * spinPeak,
        scale: 1 - 0.16 * spinPeak,
        logoTwist: index === 0 ? eased * 110 : 0,
      };
    }

    if (index === segment + 1) {
      const visible = eased >= 0.485;
      const opacity = eased >= 0.64 ? 1 : clamp((eased - 0.495) / 0.145, 0, 1);
      return {
        index,
        visible,
        interactive: eased > 0.72,
        opacity,
        rotY: (eased - 1) * 180,
        rotX: 7 * spinPeak,
        rotZ: 9 * spinPeak,
        scale: 1 - 0.16 * spinPeak,
        logoTwist: 0,
      };
    }

    return {
      index,
      visible: false,
      interactive: false,
      opacity: 0,
      rotY: index < segment ? 90 : -90,
      rotX: 0,
      rotZ: 0,
      scale: 0.84,
      logoTwist: 0,
    };
  });

  const palA = AURA_PALETTE[segment];
  const palB = AURA_PALETTE[segment + 1];

  return {
    u,
    segment,
    localT,
    eased,
    spinPeak,
    activeIndex,
    heroOrbitOpacity: clamp(1 - u * 2.1, 0, 1),
    items,
    aura: {
      ringAngle: -24 + u * 120,
      innerRingAngle: 38 - u * 150,
      scale: 1 + 0.065 * spinPeak,
      pulse: spinPeak * spinPeak,
      strokeColor: lerpRgba(palA.stroke, palB.stroke, eased),
      glowColor: lerpRgba(palA.glow, palB.glow, eased),
    },
  };
}

export function initStoryMorph() {
  const arcEl = document.querySelector('[data-story-arc]');
  const trackEl = document.querySelector('[data-story-track]');
  const stickyEl = document.querySelector('[data-story-sticky]');
  const actorEl = document.querySelector('[data-story-actor]');
  const auraEl = document.querySelector('[data-story-aura]');
  const viewportEl = document.querySelector('[data-story-viewport]');
  const headerEl = document.querySelector('.header');

  const slots = [0, 1, 2, 3].map((i) => document.querySelector(`[data-story-slot="${i}"]`));
  const visuals = [0, 1, 2, 3].map((i) => document.querySelector(`[data-story-stage-item="${i}"]`));

  if (
    !arcEl ||
    !trackEl ||
    !stickyEl ||
    !actorEl ||
    !auraEl ||
    !viewportEl ||
    slots.some((s) => !s) ||
    visuals.some((v) => !v)
  ) {
    return () => {};
  }

  const markEl = visuals[0].querySelector('.mark');
  if (markEl) {
    const settleMark = () => markEl.classList.add('mark-settled');
    markEl.addEventListener('animationend', settleMark, { once: true });
    setTimeout(settleMark, 1300);
  }

  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  let reduceMotion = motionQuery.matches;
  let isMounted = false;
  let ticking = false;
  let measurePending = false;
  let rafScrollId = 0;
  let rafMeasureId = 0;
  let lastRenderedKey = '';

  let geometry = {
    valid: false,
    slotCentersY: [0, 1, 2, 3],
    slotCentersX: [0, 0, 0, 0],
    pinViewportY: 0,
  };

  function shouldEnableMorph() {
    return !reduceMotion && window.innerWidth >= MIN_MORPH_WIDTH && window.innerHeight >= MIN_MORPH_HEIGHT;
  }

  function clearVisualStyles() {
    visuals.forEach((visual) => {
      visual.classList.remove('is-stage-active', 'is-stage-interactive', 'is-stage-hidden');
      ['--morph-op', '--morph-ry', '--morph-rx', '--morph-rz', '--morph-scale', '--hero-orbit-op'].forEach((prop) => {
        visual.style.removeProperty(prop);
      });
    });
    if (markEl) {
      markEl.style.removeProperty('--logo-twist');
    }
  }

  function mountMorph() {
    if (isMounted) return;
    isMounted = true;
    document.documentElement.classList.add('story-morph-active');
    visuals.forEach((visual) => {
      viewportEl.append(visual);
    });
    lastRenderedKey = '';
  }

  function unmountMorph() {
    if (!isMounted) return;
    isMounted = false;
    document.documentElement.classList.remove('story-morph-active');
    clearVisualStyles();
    visuals.forEach((visual, idx) => {
      slots[idx].append(visual);
    });
    lastRenderedKey = '';
  }

  function measureGeometry() {
    measurePending = false;
    if (!shouldEnableMorph()) {
      unmountMorph();
      return;
    }

    mountMorph();

    const arcRect = arcEl.getBoundingClientRect();
    const scrollY = window.scrollY || 0;
    const arcDocTop = arcRect.top + scrollY;
    const vh = window.innerHeight || 1;
    const headerHeight = headerEl ? headerEl.getBoundingClientRect().height : 84;

    const metrics = slots.map((slot) => {
      const r = slot.getBoundingClientRect();
      return {
        cx: r.left - arcRect.left + r.width / 2,
        cy: r.top - arcRect.top + r.height / 2,
        width: r.width,
        height: r.height,
      };
    });

    if (metrics[3].cy <= metrics[0].cy + 40) {
      geometry.valid = false;
      unmountMorph();
      return;
    }

    const stageHeight = Math.round(Math.max(440, ...metrics.map((m) => m.height)));
    const stageWidth = Math.round(Math.min(560, Math.max(300, metrics[1].width)));
    const heroSlotWidth = Math.round(Math.max(280, metrics[0].width));

    const trackTop = metrics[0].cy - stageHeight / 2;
    const trackHeight = metrics[3].cy - metrics[0].cy + stageHeight;

    const idealStickyTop = headerHeight + Math.max(12, (vh - headerHeight - stageHeight) / 2);
    const stickyTop = Math.round(Math.max(headerHeight + 10, Math.min(idealStickyTop, arcDocTop + trackTop)));

    trackEl.style.setProperty('--track-top', `${trackTop.toFixed(1)}px`);
    trackEl.style.setProperty('--track-height', `${trackHeight.toFixed(1)}px`);
    stickyEl.style.setProperty('--sticky-top', `${stickyTop}px`);
    stickyEl.style.setProperty('--stage-height', `${stageHeight}px`);
    actorEl.style.setProperty('--stage-width', `${stageWidth}px`);
    actorEl.style.setProperty('--hero-slot-width', `${heroSlotWidth}px`);

    geometry = {
      valid: true,
      slotCentersY: metrics.map((m) => m.cy),
      slotCentersX: metrics.map((m) => m.cx),
      pinViewportY: stickyTop + stageHeight / 2,
    };

    lastRenderedKey = '';
    renderFrame();
  }

  function renderFrame() {
    ticking = false;
    if (!isMounted || !geometry.valid) return;

    const arcRect = arcEl.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    const isArcNearViewport = arcRect.bottom > -160 && arcRect.top < vh + 160;

    const pinInArc = geometry.pinViewportY - arcRect.top;
    const u = computeArcProgress(pinInArc, geometry.slotCentersY);
    const state = computeStageTransforms(u);

    const xA = geometry.slotCentersX[state.segment];
    const xB = geometry.slotCentersX[state.segment + 1];
    const actorX = lerp(xA, xB, state.eased);

    const frameKey = `${u.toFixed(4)}|${actorX.toFixed(1)}|${isArcNearViewport ? 1 : 0}`;
    if (frameKey === lastRenderedKey) return;
    lastRenderedKey = frameKey;

    actorEl.style.setProperty('--actor-x', `${actorX.toFixed(2)}px`);

    auraEl.style.setProperty('--aura-rot', `${state.aura.ringAngle.toFixed(2)}deg`);
    auraEl.style.setProperty('--aura-rot-inner', `${state.aura.innerRingAngle.toFixed(2)}deg`);
    auraEl.style.setProperty('--aura-scale', state.aura.scale.toFixed(4));
    auraEl.style.setProperty('--aura-pulse', state.aura.pulse.toFixed(4));
    auraEl.style.setProperty('--aura-stroke', state.aura.strokeColor);
    auraEl.style.setProperty('--aura-glow', state.aura.glowColor);

    visuals[0].style.setProperty('--hero-orbit-op', state.heroOrbitOpacity.toFixed(3));
    if (markEl) {
      markEl.style.setProperty('--logo-twist', `${state.items[0].logoTwist.toFixed(2)}deg`);
    }

    state.items.forEach((item, idx) => {
      const el = visuals[idx];
      el.classList.toggle('is-stage-hidden', !item.visible);
      el.classList.toggle('is-stage-interactive', item.interactive);
      el.classList.toggle('is-stage-active', isArcNearViewport && item.visible && idx === state.activeIndex);

      el.style.setProperty('--morph-op', item.opacity.toFixed(3));
      el.style.setProperty('--morph-ry', `${item.rotY.toFixed(2)}deg`);
      el.style.setProperty('--morph-rx', `${item.rotX.toFixed(2)}deg`);
      el.style.setProperty('--morph-rz', `${item.rotZ.toFixed(2)}deg`);
      el.style.setProperty('--morph-scale', item.scale.toFixed(4));
    });
  }

  function requestScrollFrame() {
    if (!isMounted || ticking) return;
    ticking = true;
    rafScrollId = requestAnimationFrame(renderFrame);
  }

  function requestMeasure() {
    if (measurePending) return;
    measurePending = true;
    rafMeasureId = requestAnimationFrame(measureGeometry);
  }

  const onMotionChange = (event) => {
    reduceMotion = event.matches;
    requestMeasure();
  };

  if (typeof motionQuery.addEventListener === 'function') {
    motionQuery.addEventListener('change', onMotionChange);
  }

  addEventListener('scroll', requestScrollFrame, { passive: true });
  addEventListener('resize', requestMeasure, { passive: true });
  addEventListener('pageshow', requestMeasure);

  let resizeObserver = null;
  if ('ResizeObserver' in window) {
    resizeObserver = new ResizeObserver(requestMeasure);
    resizeObserver.observe(arcEl);
  }

  if (document.fonts && typeof document.fonts.ready?.then === 'function') {
    document.fonts.ready.then(requestMeasure);
  }

  // Inicialización síncrona antes del primer pintado para evitar parpadeos
  measureGeometry();

  return () => {
    cancelAnimationFrame(rafScrollId);
    cancelAnimationFrame(rafMeasureId);
    resizeObserver?.disconnect();
    removeEventListener('scroll', requestScrollFrame);
    removeEventListener('resize', requestMeasure);
    removeEventListener('pageshow', requestMeasure);
    if (typeof motionQuery.removeEventListener === 'function') {
      motionQuery.removeEventListener('change', onMotionChange);
    }
    unmountMorph();
  };
}
