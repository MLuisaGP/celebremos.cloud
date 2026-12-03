const DEFAULT_THRESHOLD = 55;
const DEFAULT_DECAY_MS = 420;
const DEFAULT_INERTIA_GAP_MS = 85;
const DEFAULT_ANIM_DURATION_MS = 620;
const DEFAULT_POST_LOCK_MS = 110;
const TOUCH_SWIPE_THRESHOLD = 45;
const EDGE_TOLERANCE_PX = 24;

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function easeInOutCubic(t) {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function normalizeWheelDelta(deltaY, deltaMode = 0, viewportHeight = 900) {
  if (!Number.isFinite(deltaY)) return 0;
  if (deltaMode === 1) return deltaY * 32;
  if (deltaMode === 2) return deltaY * viewportHeight * 0.8;
  return deltaY;
}

/**
 * Máquina de estados pura para filtrar sensibilidad e inercia de touchpad/rueda:
 * - Ignora toques leves por debajo de `threshold` (evita saltos accidentales).
 * - Decae la acumulación tras una pausa (`decayMs`).
 * - Filtra la cola de inercia tras una transición para garantizar 1 sección por gesto.
 */
export function createScrollIntentTracker({
  threshold = DEFAULT_THRESHOLD,
  decayMs = DEFAULT_DECAY_MS,
  inertiaGapMs = DEFAULT_INERTIA_GAP_MS,
} = {}) {
  let accumulated = 0;
  let lastEventTime = 0;
  let lastAbsDelta = 0;
  let waitingForInertiaEnd = false;
  let lockUntil = 0;

  return {
    reset(now = 0) {
      accumulated = 0;
      lastAbsDelta = 0;
      lastEventTime = now;
      waitingForInertiaEnd = false;
    },

    lock(untilTime) {
      lockUntil = Math.max(lockUntil, untilTime);
      accumulated = 0;
      waitingForInertiaEnd = true;
    },

    push(rawDelta, now) {
      const absDelta = Math.abs(rawDelta);
      if (absDelta < 1) {
        return { trigger: 0, accumulated };
      }

      const gap = lastEventTime > 0 ? now - lastEventTime : Number.POSITIVE_INFINITY;
      lastEventTime = now;

      if (now < lockUntil) {
        lastAbsDelta = absDelta;
        return { trigger: 0, accumulated: 0 };
      }

      // Tras terminar el bloqueo de transición, absorbe la cola de inercia del touchpad
      // hasta detectar una pausa breve o un nuevo impulso claro del usuario.
      if (waitingForInertiaEnd) {
        const isQuietPause = gap >= inertiaGapMs;
        const isFreshImpulse = absDelta > lastAbsDelta * 1.3 && absDelta >= 16;
        lastAbsDelta = absDelta;
        if (!isQuietPause && !isFreshImpulse) {
          return { trigger: 0, accumulated: 0 };
        }
        waitingForInertiaEnd = false;
        accumulated = 0;
      }

      if (gap > decayMs) {
        accumulated = 0;
      }

      // Cambio de dirección reinicia el acumulador para respuesta limpia
      if (accumulated !== 0 && Math.sign(rawDelta) !== Math.sign(accumulated)) {
        accumulated = 0;
      }

      accumulated += rawDelta;
      lastAbsDelta = absDelta;

      if (Math.abs(accumulated) >= threshold) {
        const direction = Math.sign(accumulated);
        accumulated = 0;
        waitingForInertiaEnd = true;
        return { trigger: direction, accumulated: 0 };
      }

      return { trigger: 0, accumulated };
    },
  };
}

/**
 * Resuelve el siguiente índice objetivo (siempre de uno en uno).
 * Índices 0..3 corresponden a #inicio, #organiza, #celebra, #recuerda.
 * Índice 4 corresponde a la salida limpia hacia la sección siguiente (#proceso) al avanzar desde 03.
 */
export function resolveSectionTarget(currentIndex, direction, { lastArcIndex = 3, hasExitTarget = true } = {}) {
  if (direction > 0) {
    const maxIndex = hasExitTarget ? lastArcIndex + 1 : lastArcIndex;
    return currentIndex < maxIndex ? currentIndex + 1 : null;
  }
  if (direction < 0) {
    return currentIndex > 0 ? currentIndex - 1 : null;
  }
  return null;
}

export function initSectionSnap() {
  const arcEl = document.querySelector('[data-story-arc]');
  const headerEl = document.querySelector('.header');
  const exitSection = arcEl?.nextElementSibling?.matches?.('section')
    ? arcEl.nextElementSibling
    : document.querySelector('#proceso');
  const arcSections = ['#inicio', '#organiza', '#celebra', '#recuerda'].map((sel) => document.querySelector(sel));
  const slots = [0, 1, 2, 3].map((i) => document.querySelector(`[data-story-slot="${i}"]`));

  if (!arcEl || arcSections.some((s) => !s)) {
    return () => {};
  }

  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  let reduceMotion = motionQuery.matches;
  let isAnimating = false;
  let animRafId = 0;

  const tracker = createScrollIntentTracker({
    threshold: DEFAULT_THRESHOLD,
    decayMs: DEFAULT_DECAY_MS,
    inertiaGapMs: DEFAULT_INERTIA_GAP_MS,
  });

  function getHeaderHeight() {
    return headerEl ? headerEl.getBoundingClientRect().height : 84;
  }

  function isModalOpen() {
    return document.body.classList.contains('modal-open');
  }

  function isEditableTarget(target) {
    if (!(target instanceof Element)) return false;
    return Boolean(target.closest('input, textarea, select, [contenteditable="true"], .quote-modal'));
  }

  /**
   * Calcula la posición scrollY ideal para cada capítulo 00..03 (y salida 04),
   * alineando el capítulo bajo el header y centrando el morph 3D en su estado erguido.
   */
  function getTargetScrollTop(index) {
    if (index === 0) return 0;

    const headerH = getHeaderHeight();

    if (index === arcSections.length) {
      if (!exitSection) return null;
      return Math.max(0, Math.round(exitSection.getBoundingClientRect().top + window.scrollY - headerH));
    }

    const section = arcSections[index];
    if (!section) return null;

    const secDocTop = section.getBoundingClientRect().top + window.scrollY;
    const baseTop = Math.max(0, secDocTop - headerH);

    // Si el morph de escritorio está activo, alinea suavemente con el centro exacto del slot
    // sin ocultar la cabecera editorial (.chapter-top) del capítulo.
    const slot = slots[index];
    if (slot && document.documentElement.classList.contains('story-morph-active')) {
      const stickyEl = document.querySelector('[data-story-sticky]');
      const stickyStyle = stickyEl ? getComputedStyle(stickyEl) : null;
      const stickyTop = stickyStyle ? parseFloat(stickyStyle.top) || headerH + 20 : headerH + 20;
      const stageHeight = stickyEl ? stickyEl.getBoundingClientRect().height || 460 : 460;
      const pinViewportY = stickyTop + stageHeight / 2;
      const slotRect = slot.getBoundingClientRect();
      const slotDocCenter = slotRect.top + window.scrollY + slotRect.height / 2;
      const morphAligned = slotDocCenter - pinViewportY;
      return Math.round(clamp(morphAligned, baseTop, baseTop + 56));
    }

    return Math.round(baseTop);
  }

  /**
   * Determina si el scroll actual está dentro del arco 00..03 y qué índice es el activo.
   */
  function getArcState() {
    const scrollY = window.scrollY || 0;
    const headerH = getHeaderHeight();
    const exitTop = exitSection
      ? exitSection.getBoundingClientRect().top + scrollY - headerH
      : arcEl.getBoundingClientRect().bottom + scrollY - headerH;

    // Fuera del arco (el usuario ya está en la sección 04 o más abajo): scroll libre
    if (scrollY >= exitTop - 10) {
      return { inArc: false, currentIndex: arcSections.length, exitTop };
    }

    // Encuentra la sección del arco cuyo punto de parada está más cerca del scroll actual
    let closestIdx = 0;
    let minDist = Number.POSITIVE_INFINITY;
    for (let i = 0; i < arcSections.length; i += 1) {
      const stopY = getTargetScrollTop(i);
      const dist = Math.abs(scrollY - stopY);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = i;
      }
    }

    return { inArc: true, currentIndex: closestIdx, exitTop };
  }

  /**
   * Si una sección es claramente más alta que el viewport disponible (ej. móvil apilado),
   * permite hacer scroll normal dentro de la sección antes de saltar a la siguiente/anterior.
   */
  function canConsumeScrollInsideSection(section, direction) {
    if (!section) return false;
    const rect = section.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    const headerH = getHeaderHeight();
    const availableH = vh - headerH;

    // En escritorio las secciones 00–03 caben visualmente en pantalla (el margen extra es padding)
    if (rect.height <= availableH + 140) return false;

    if (direction > 0) {
      return rect.bottom > vh + EDGE_TOLERANCE_PX;
    }
    return rect.top < headerH - EDGE_TOLERANCE_PX;
  }

  function cancelAnimation() {
    if (animRafId) {
      cancelAnimationFrame(animRafId);
      animRafId = 0;
    }
    isAnimating = false;
  }

  function animateScrollTo(targetY, duration = DEFAULT_ANIM_DURATION_MS) {
    cancelAnimation();
    const startY = window.scrollY || 0;
    const distance = targetY - startY;

    if (Math.abs(distance) < 2) {
      window.scrollTo({ top: targetY, behavior: 'instant' });
      tracker.lock(performance.now() + DEFAULT_POST_LOCK_MS);
      return;
    }

    isAnimating = true;
    const startTime = performance.now();
    tracker.lock(startTime + duration + DEFAULT_POST_LOCK_MS);

    function step(now) {
      const elapsed = now - startTime;
      const progress = clamp(elapsed / duration, 0, 1);
      const eased = easeInOutCubic(progress);
      const nextY = startY + distance * eased;

      window.scrollTo({ top: nextY, behavior: 'instant' });

      if (progress < 1) {
        animRafId = requestAnimationFrame(step);
      } else {
        window.scrollTo({ top: targetY, behavior: 'instant' });
        isAnimating = false;
        animRafId = 0;
      }
    }

    animRafId = requestAnimationFrame(step);
  }

  function stepSection(currentIndex, direction) {
    // Si el usuario vuelve subiendo desde el borde inferior de 03 (#proceso), primero encuadra 03 (#recuerda)
    if (direction < 0 && currentIndex === arcSections.length - 1) {
      const target3 = getTargetScrollTop(currentIndex);
      if (target3 !== null && window.scrollY > target3 + 120) {
        animateScrollTo(target3);
        return true;
      }
    }

    const nextIndex = resolveSectionTarget(currentIndex, direction, {
      lastArcIndex: arcSections.length - 1,
      hasExitTarget: Boolean(exitSection),
    });
    if (nextIndex === null) return false;

    const targetY = getTargetScrollTop(nextIndex);
    if (targetY === null) return false;

    animateScrollTo(targetY);
    return true;
  }

  const onWheel = (event) => {
    if (reduceMotion || isModalOpen() || event.ctrlKey || isEditableTarget(event.target)) return;

    // Ignora gestos principalmente horizontales
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

    const dy = normalizeWheelDelta(event.deltaY, event.deltaMode, window.innerHeight || 900);
    if (Math.abs(dy) < 1) return;

    const direction = Math.sign(dy);
    const now = performance.now();

    if (isAnimating) {
      event.preventDefault();
      tracker.push(dy, now);
      return;
    }

    const { inArc, currentIndex } = getArcState();
    if (!inArc) {
      tracker.reset(now);
      return;
    }

    // En el tope superior (00) hacia arriba, no bloquear
    if (currentIndex === 0 && direction < 0 && window.scrollY <= 2) {
      tracker.reset(now);
      return;
    }

    // Si la sección actual es más alta que el viewport y aún tiene contenido por leer, deja scrollear dentro
    if (canConsumeScrollInsideSection(arcSections[currentIndex], direction)) {
      tracker.reset(now);
      return;
    }

    // Dentro del arco 00–03: retiene micro-movimientos y avanza al superar el umbral intencional
    event.preventDefault();
    const { trigger } = tracker.push(dy, now);
    if (trigger !== 0) {
      stepSection(currentIndex, trigger);
    }
  };

  // Soporte deliberado para gestos táctiles (swipe claro en bordes de sección)
  let touchStartY = 0;
  let touchStartX = 0;
  let touchStartTime = 0;
  let touchActive = false;

  const onTouchStart = (event) => {
    if (reduceMotion || isModalOpen() || event.touches.length !== 1 || isEditableTarget(event.target)) {
      touchActive = false;
      return;
    }
    const touch = event.touches[0];
    touchStartY = touch.clientY;
    touchStartX = touch.clientX;
    touchStartTime = performance.now();
    touchActive = true;
  };

  const onTouchEnd = (event) => {
    if (!touchActive || reduceMotion || isModalOpen() || isAnimating) return;
    touchActive = false;
    const touch = event.changedTouches[0];
    if (!touch) return;

    const dy = touchStartY - touch.clientY;
    const dx = Math.abs(touchStartX - touch.clientX);
    const elapsed = performance.now() - touchStartTime;

    if (Math.abs(dy) < TOUCH_SWIPE_THRESHOLD || dx > Math.abs(dy) * 0.7 || elapsed > 750) return;

    const direction = Math.sign(dy);
    const { inArc, currentIndex } = getArcState();
    if (!inArc) return;
    if (currentIndex === 0 && direction < 0 && window.scrollY <= 2) return;
    if (canConsumeScrollInsideSection(arcSections[currentIndex], direction)) return;

    stepSection(currentIndex, direction);
  };

  // Teclado (PageDown / PageUp / flechas dentro del arco cuando no hay control editable enfocado)
  const onKeyDown = (event) => {
    if (reduceMotion || isModalOpen() || isEditableTarget(event.target)) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    let direction = 0;
    if (event.key === 'PageDown' || event.key === 'ArrowDown') direction = 1;
    else if (event.key === 'PageUp' || event.key === 'ArrowUp') direction = -1;
    else return;

    const { inArc, currentIndex } = getArcState();
    if (!inArc) return;
    if (currentIndex === 0 && direction < 0 && window.scrollY <= 2) return;
    if (canConsumeScrollInsideSection(arcSections[currentIndex], direction)) return;

    event.preventDefault();
    if (!isAnimating) {
      stepSection(currentIndex, direction);
    }
  };

  // Cancelar transición si el usuario hace clic en un enlace de navegación o del rail lateral
  const onAnchorClick = (event) => {
    const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
    if (!link) return;
    cancelAnimation();
    tracker.lock(performance.now() + 500);
  };

  const onMotionChange = (event) => {
    reduceMotion = event.matches;
    if (reduceMotion) {
      cancelAnimation();
      tracker.reset(performance.now());
    }
  };

  if (typeof motionQuery.addEventListener === 'function') {
    motionQuery.addEventListener('change', onMotionChange);
  }

  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchend', onTouchEnd, { passive: true });
  window.addEventListener('keydown', onKeyDown);
  document.addEventListener('click', onAnchorClick);

  return () => {
    cancelAnimation();
    window.removeEventListener('wheel', onWheel);
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('touchend', onTouchEnd);
    window.removeEventListener('keydown', onKeyDown);
    document.removeEventListener('click', onAnchorClick);
    if (typeof motionQuery.removeEventListener === 'function') {
      motionQuery.removeEventListener('change', onMotionChange);
    }
  };
}
