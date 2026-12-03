function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function initProcessCinematic() {
  const section = document.querySelector('[data-process-cinematic]');
  const track = section?.querySelector('[data-process-track]');
  const sticky = section?.querySelector('.process-sticky');
  const barsCanvas = section?.querySelector('[data-process-bars]');
  const barsCtx = barsCanvas?.getContext('2d');
  const introStage = section?.querySelector('.process-intro-stage');
  const scenes = section ? Array.from(section.querySelectorAll('[data-process-step]')) : [];
  const dots = section ? Array.from(section.querySelectorAll('.process-dot[data-process-goto]')) : [];
  const gotoButtons = section ? Array.from(section.querySelectorAll('[data-process-goto]')) : [];
  const prevBtn = section?.querySelector('[data-process-prev]');
  const nextBtn = section?.querySelector('[data-process-next]');
  const counterEl = section?.querySelector('[data-process-counter]');
  const fillEl = section?.querySelector('[data-process-fill]');
  const briefVis = section?.querySelector('.pvis-brief');
  const swatches = section ? Array.from(section.querySelectorAll('[data-swatch]')) : [];
  const headerEl = document.querySelector('.header');

  if (!section || !track || scenes.length === 0) {
    return () => {};
  }

  const count = scenes.length;
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(pointer: fine)').matches;
  let reduceMotion = motionQuery.matches;
  let isNearViewport = true;
  let activeIndex = -1;
  let ticking = false;
  let rafId = 0;
  let canvasW = 1;
  let canvasH = 1;

  function getHeaderHeight() {
    return headerEl ? headerEl.getBoundingClientRect().height : 84;
  }

  function sizeCanvas() {
    if (!barsCanvas || !barsCtx) return;
    canvasW = barsCanvas.clientWidth || 1;
    canvasH = barsCanvas.clientHeight || 1;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    barsCanvas.width = Math.round(canvasW * ratio);
    barsCanvas.height = Math.round(canvasH * ratio);
    barsCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function clearBars() {
    if (!barsCtx) return;
    barsCtx.clearRect(0, 0, canvasW, canvasH);
    section.classList.remove('process-curtain-light');
  }

  /**
   * Dibuja ondas de luz fluidas y luminosas que crecen desde arriba y abajo
   * conforme el usuario hace scroll hasta envolver suavemente la escena.
   */
  function drawLightWaves(closing, theme) {
    if (!barsCtx) return;
    barsCtx.clearRect(0, 0, canvasW, canvasH);
    if (closing <= 0.001) return;

    const isLight = theme === 'light';
    const ease = 1 - Math.pow(1 - closing, 2.2);
    const ampFade = Math.sin(closing * Math.PI); // máxima ondulación al medio, se aplana al cerrar
    const baseAmp = Math.min(canvasH * 0.11, 78) * (0.28 + ampFade * 0.72);
    const segments = Math.max(32, Math.min(72, Math.round(canvasW / 24)));
    const dx = canvasW / segments;

    const layers = isLight
      ? [
          {
            reach: 1.24,
            amp: baseAmp * 1.25,
            freq1: 2.1,
            freq2: 4.3,
            phase: 0.4,
            fillStart: 'rgba(255, 154, 80, 0.34)',
            fillEnd: 'rgba(214, 7, 101, 0.08)',
            crest: null,
          },
          {
            reach: 1.14,
            amp: baseAmp * 1.05,
            freq1: 2.7,
            freq2: 5.1,
            phase: 1.9,
            fillStart: 'rgba(255, 224, 236, 0.62)',
            fillEnd: 'rgba(255, 154, 80, 0.14)',
            crest: null,
          },
          {
            reach: 1.06,
            amp: baseAmp * 0.88,
            freq1: 2.35,
            freq2: 4.7,
            phase: 3.1,
            fillStart: '#f9eaf1',
            fillEnd: `rgba(249, 234, 241, ${(0.88 + closing * 0.12).toFixed(3)})`,
            crest: 'rgba(255, 246, 236, 0.9)',
            glow: 'rgba(255, 154, 80, 0.85)',
          },
        ]
      : [
          {
            reach: 1.24,
            amp: baseAmp * 1.25,
            freq1: 2.2,
            freq2: 4.4,
            phase: 0.8,
            fillStart: 'rgba(214, 7, 101, 0.42)',
            fillEnd: 'rgba(255, 154, 80, 0.1)',
            crest: null,
          },
          {
            reach: 1.14,
            amp: baseAmp * 1.02,
            freq1: 2.8,
            freq2: 5.2,
            phase: 2.3,
            fillStart: 'rgba(144, 4, 84, 0.68)',
            fillEnd: 'rgba(214, 7, 101, 0.18)',
            crest: null,
          },
          {
            reach: 1.06,
            amp: baseAmp * 0.86,
            freq1: 2.4,
            freq2: 4.8,
            phase: 3.6,
            fillStart: '#4f0638',
            fillEnd: `rgba(79, 6, 56, ${(0.9 + closing * 0.1).toFixed(3)})`,
            crest: 'rgba(255, 174, 112, 0.88)',
            glow: 'rgba(214, 7, 101, 0.85)',
          },
        ];

    for (const fromTop of [true, false]) {
      const dir = fromTop ? 1 : -1;
      const sideOffset = fromTop ? 0 : 1.75;

      for (const layer of layers) {
        const reachY = canvasH * 0.54 * ease * layer.reach;
        const points = [];

        for (let i = 0; i <= segments; i += 1) {
          const t = i / segments;
          const x = i * dx;
          const wave =
            Math.sin(t * Math.PI * layer.freq1 + layer.phase + sideOffset + closing * 3.4) * layer.amp +
            Math.cos(t * Math.PI * layer.freq2 - layer.phase * 0.7 + closing * 2.1) * (layer.amp * 0.36);
          const rawY = fromTop ? reachY + wave : canvasH - reachY - wave;
          const y = clamp(rawY, -24, canvasH + 24);
          points.push([x, y]);
        }

        // Relleno de la onda de luz
        barsCtx.save();
        barsCtx.beginPath();
        barsCtx.moveTo(0, fromTop ? 0 : canvasH);
        for (const [x, y] of points) {
          barsCtx.lineTo(x, y);
        }
        barsCtx.lineTo(canvasW, fromTop ? 0 : canvasH);
        barsCtx.closePath();

        const edgeY = fromTop ? Math.min(canvasH, reachY + layer.amp) : Math.max(0, canvasH - reachY - layer.amp);
        const grad = barsCtx.createLinearGradient(0, fromTop ? 0 : canvasH, 0, edgeY + dir * 2);
        grad.addColorStop(0, layer.fillStart);
        grad.addColorStop(1, layer.fillEnd);
        barsCtx.fillStyle = grad;
        barsCtx.fill();

        // Filo luminoso brillante en la cresta de la onda principal
        if (layer.crest && closing < 0.97) {
          barsCtx.beginPath();
          for (let i = 0; i < points.length; i += 1) {
            const [x, y] = points[i];
            if (i === 0) barsCtx.moveTo(x, y);
            else barsCtx.lineTo(x, y);
          }
          barsCtx.strokeStyle = layer.crest;
          barsCtx.lineWidth = 2.4;
          barsCtx.shadowColor = layer.glow;
          barsCtx.shadowBlur = 18;
          barsCtx.stroke();
        }
        barsCtx.restore();
      }
    }
  }

  function resetPointerVars() {
    section.style.setProperty('--px', '0');
    section.style.setProperty('--py', '0');
  }

  function applyStaticFallback() {
    section.classList.remove('process-cinematic-ready', 'process-curtain-light');
    section.dataset.activeStep = '0';
    section.style.removeProperty('--process-p');
    section.style.removeProperty('--scene-p');
    if (introStage) {
      introStage.style.removeProperty('--intro-y');
      introStage.style.removeProperty('--intro-scale');
    }
    clearBars();
    resetPointerVars();
    if (fillEl) {
      fillEl.style.transform = 'scaleX(1)';
    }
    scenes.forEach((scene) => {
      scene.classList.remove('is-past', 'is-next');
      scene.classList.add('is-active');
      scene.removeAttribute('aria-hidden');
    });
    dots.forEach((dot, idx) => {
      dot.classList.toggle('is-active', idx === 0);
      dot.classList.remove('is-passed');
      if (idx === 0) dot.setAttribute('aria-current', 'step');
      else dot.removeAttribute('aria-current');
    });
    if (prevBtn) prevBtn.disabled = true;
    if (nextBtn) nextBtn.disabled = true;
    activeIndex = -1;
  }

  function setActiveScene(nextIndex) {
    if (nextIndex === activeIndex) return;
    activeIndex = nextIndex;
    section.dataset.activeStep = String(activeIndex);

    if (counterEl) {
      if (activeIndex === 0) {
        counterEl.textContent = '100% personalizado';
      } else if (activeIndex === count - 1) {
        counterEl.textContent = 'Tu evento';
      } else {
        const stepNum = String(activeIndex).padStart(2, '0');
        const totalSteps = String(Math.max(1, count - 2)).padStart(2, '0');
        counterEl.textContent = `Paso ${stepNum} / ${totalSteps}`;
      }
    }

    scenes.forEach((scene, idx) => {
      const isCurrent = idx === activeIndex;
      const isPast = idx < activeIndex;
      const isNext = idx > activeIndex;

      scene.classList.toggle('is-active', isCurrent);
      scene.classList.toggle('is-past', isPast);
      scene.classList.toggle('is-next', isNext);
      scene.setAttribute('aria-hidden', isCurrent ? 'false' : 'true');
    });

    dots.forEach((dot, idx) => {
      const isCurrent = idx === activeIndex;
      dot.classList.toggle('is-active', isCurrent);
      dot.classList.toggle('is-passed', idx < activeIndex);
      if (isCurrent) {
        dot.setAttribute('aria-current', 'step');
      } else {
        dot.removeAttribute('aria-current');
      }
    });

    if (prevBtn) prevBtn.disabled = activeIndex <= 0;
    if (nextBtn) nextBtn.disabled = activeIndex >= count - 1;
  }

  function update() {
    ticking = false;
    if (reduceMotion) return;

    const headerH = getHeaderHeight();
    const trackRect = track.getBoundingClientRect();
    const stickyHeight = Math.max(1, window.innerHeight - headerH);
    const maxScroll = Math.max(1, trackRect.height - stickyHeight);
    const scrolled = headerH - trackRect.top;
    const progress = clamp(scrolled / maxScroll, 0, 1);

    const nextIndex = Math.min(count - 1, Math.floor(progress * count));
    const localProgress = clamp(progress * count - nextIndex, 0, 1);

    section.style.setProperty('--process-p', progress.toFixed(4));
    section.style.setProperty('--scene-p', localProgress.toFixed(4));
    if (fillEl) {
      fillEl.style.transform = `scaleX(${Math.max(0.05, progress).toFixed(4)})`;
    }

    setActiveScene(nextIndex);

    // Ondas de luz en la escena 0 (morado -> blush) y al cerrar la escena 4 (blush -> vino)
    if (nextIndex === 0) {
      const closing = clamp((localProgress - 0.18) / 0.82, 0, 1);
      drawLightWaves(closing, 'light');
      section.classList.toggle('process-curtain-light', closing > 0.72);
      if (introStage) {
        introStage.style.setProperty('--intro-y', `${(-localProgress * 22).toFixed(2)}px`);
        introStage.style.setProperty('--intro-scale', (0.96 + Math.min(localProgress * 1.8, 1) * 0.04).toFixed(4));
      }
    } else if (nextIndex === count - 2) {
      const closing = clamp((localProgress - 0.52) / 0.48, 0, 1);
      drawLightWaves(closing, 'dark');
      section.classList.remove('process-curtain-light');
    } else {
      clearBars();
    }
  }

  function requestTick() {
    if (reduceMotion || !isNearViewport) return;
    if (!ticking) {
      ticking = true;
      rafId = requestAnimationFrame(update);
    }
  }

  function handleResize() {
    sizeCanvas();
    requestTick();
  }

  function scrollToStep(index) {
    const safeIdx = clamp(index, 0, count - 1);
    if (reduceMotion) {
      scenes[safeIdx]?.scrollIntoView({ behavior: 'auto', block: 'center' });
      return;
    }

    const headerH = getHeaderHeight();
    const trackRect = track.getBoundingClientRect();
    const trackDocTop = trackRect.top + window.scrollY;
    const stickyHeight = Math.max(1, window.innerHeight - headerH);
    const maxScroll = Math.max(1, trackRect.height - stickyHeight);
    const targetProgress = safeIdx === 0 ? 0.02 : safeIdx === count - 1 ? 0.96 : (safeIdx + 0.28) / count;
    const targetY = trackDocTop - headerH + targetProgress * maxScroll;

    window.scrollTo({
      top: Math.max(0, Math.round(targetY)),
      behavior: 'smooth',
    });
  }

  const onDotClick = (event) => {
    const idx = Number(event.currentTarget.dataset.processGoto);
    if (Number.isFinite(idx)) {
      scrollToStep(idx);
    }
  };

  const onPrevClick = () => {
    scrollToStep(Math.max(0, activeIndex - 1));
  };

  const onNextClick = () => {
    scrollToStep(Math.min(count - 1, activeIndex + 1));
  };

  const onSwatchClick = (event) => {
    const btn = event.currentTarget;
    const tone = btn.dataset.swatch;
    if (!tone || !briefVis) return;
    briefVis.dataset.swatchTone = tone;
    swatches.forEach((s) => s.classList.toggle('is-selected', s === btn));
  };

  const onPointerMove = (event) => {
    if (reduceMotion || !sticky || !isNearViewport) return;
    const rect = sticky.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = clamp(((event.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
    const ny = clamp(((event.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
    section.style.setProperty('--px', nx.toFixed(3));
    section.style.setProperty('--py', ny.toFixed(3));
  };

  gotoButtons.forEach((btn) => btn.addEventListener('click', onDotClick));
  prevBtn?.addEventListener('click', onPrevClick);
  nextBtn?.addEventListener('click', onNextClick);
  swatches.forEach((swatch) => swatch.addEventListener('click', onSwatchClick));

  if (finePointer && sticky) {
    sticky.addEventListener('pointermove', onPointerMove, { passive: true });
    sticky.addEventListener('pointerleave', resetPointerVars, { passive: true });
  }

  let observer = null;
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isNearViewport = entry.isIntersecting;
          if (isNearViewport && !reduceMotion) {
            sizeCanvas();
            update();
          }
        });
      },
      { rootMargin: '260px 0px 260px 0px', threshold: 0 },
    );
    observer.observe(section);
  }

  function activate() {
    if (reduceMotion) {
      applyStaticFallback();
      return;
    }
    section.classList.add('process-cinematic-ready');
    resetPointerVars();
    sizeCanvas();
    update();
  }

  const onMotionChange = (event) => {
    reduceMotion = event.matches;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
      ticking = false;
    }
    activate();
  };

  if (typeof motionQuery.addEventListener === 'function') {
    motionQuery.addEventListener('change', onMotionChange);
  }

  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('resize', handleResize, { passive: true });

  activate();

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    observer?.disconnect();
    window.removeEventListener('scroll', requestTick);
    window.removeEventListener('resize', handleResize);
    gotoButtons.forEach((btn) => btn.removeEventListener('click', onDotClick));
    prevBtn?.removeEventListener('click', onPrevClick);
    nextBtn?.removeEventListener('click', onNextClick);
    swatches.forEach((swatch) => swatch.removeEventListener('click', onSwatchClick));
    if (finePointer && sticky) {
      sticky.removeEventListener('pointermove', onPointerMove);
      sticky.removeEventListener('pointerleave', resetPointerVars);
    }
    if (typeof motionQuery.removeEventListener === 'function') {
      motionQuery.removeEventListener('change', onMotionChange);
    }
  };
}
