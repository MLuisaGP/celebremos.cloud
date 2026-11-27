export function initNavigation() {
  const header = document.querySelector('.header');
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const railLinks = Array.from(document.querySelectorAll('.rail a'));
  const navLinks = Array.from(document.querySelectorAll('.links a'));
  const fill = document.querySelector('.rail-fill');
  const menuBtn = document.querySelector('.menu');
  const linksEl = document.querySelector('#links');
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const parallaxEls = Array.from(document.querySelectorAll('.parallax'));

  let reduceMotion = motionQuery.matches;
  let ticking = false;
  let rafId = 0;

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function resetDynamicMotion() {
    sections.forEach((sec) => {
      sec.style.setProperty('--sec-p', '0.5');
    });
    parallaxEls.forEach((el) => {
      el.style.setProperty('--par', '0px');
    });
  }

  function updateScrollState() {
    ticking = false;
    const vh = innerHeight || 1;
    const scrollY = window.scrollY || 0;

    if (header) {
      header.classList.toggle('scrolled', scrollY > 24);
    }

    let activeIndex = 0;
    const target = vh * 0.42;

    sections.forEach((sec, idx) => {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= target) activeIndex = idx;

      // Progreso normalizado [0, 1] relativo solo a cada sección visible
      if (!reduceMotion) {
        const total = rect.height + vh;
        const raw = total > 0 ? (vh - rect.top) / total : 0.5;
        const progress = clamp(raw, 0, 1);
        if (rect.bottom >= -120 && rect.top <= vh + 120) {
          sec.style.setProperty('--sec-p', progress.toFixed(4));
        }
      }
    });

    const activeId = sections[activeIndex]?.id;

    railLinks.forEach((link, idx) => {
      const isCurrent = idx === activeIndex;
      link.classList.toggle('active', isCurrent);
      if (isCurrent) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });

    navLinks.forEach((link) => {
      link.classList.toggle('active', link.hash === `#${activeId}`);
    });

    // Progreso continuo del rail usando transform: scaleY (sin layout thrashing)
    if (fill && railLinks.length > 1) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const docProgress = clamp(scrollY / maxScroll, 0, 1);
      fill.style.setProperty('--rail-p', docProgress.toFixed(4));
    }

    if (!reduceMotion) {
      parallaxEls.forEach((el) => {
        const sec = el.closest('section');
        if (!sec) return;
        const rect = sec.getBoundingClientRect();
        if (rect.bottom > -80 && rect.top < vh + 80) {
          const offset = (vh / 2 - (rect.top + rect.height / 2)) * Number(el.dataset.speed || 0.04);
          el.style.setProperty('--par', `${clamp(offset, -34, 34).toFixed(2)}px`);
        }
      });
    }
  }

  function requestTick() {
    if (!ticking) {
      ticking = true;
      rafId = requestAnimationFrame(updateScrollState);
    }
  }

  const handleMotionChange = (event) => {
    reduceMotion = event.matches;
    if (reduceMotion) {
      resetDynamicMotion();
    } else {
      requestTick();
    }
  };

  if (typeof motionQuery.addEventListener === 'function') {
    motionQuery.addEventListener('change', handleMotionChange);
  }

  addEventListener('scroll', requestTick, { passive: true });
  addEventListener('resize', requestTick, { passive: true });
  addEventListener('pageshow', requestTick);

  if (reduceMotion) {
    resetDynamicMotion();
  }
  updateScrollState();

  function setMenuButtonLabel(isOpen) {
    if (!menuBtn) return;
    menuBtn.replaceChildren();
    menuBtn.append(document.createTextNode(isOpen ? 'Cerrar ' : 'Menú '));
    const icon = document.createElement('i');
    icon.className = isOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
    icon.setAttribute('aria-hidden', 'true');
    menuBtn.append(icon);
  }

  function closeMenu(returnFocus = false) {
    if (!linksEl || !menuBtn) return;
    linksEl.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
    setMenuButtonLabel(false);
    if (returnFocus) menuBtn.focus();
  }

  if (menuBtn && linksEl) {
    menuBtn.addEventListener('click', () => {
      const isOpen = linksEl.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
      setMenuButtonLabel(isOpen);
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => closeMenu(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && linksEl.classList.contains('open')) {
        closeMenu(true);
      }
    });

    document.addEventListener('click', (event) => {
      if (
        linksEl.classList.contains('open') &&
        !linksEl.contains(event.target) &&
        !menuBtn.contains(event.target)
      ) {
        closeMenu(false);
      }
    });
  }

  return () => {
    cancelAnimationFrame(rafId);
    removeEventListener('scroll', requestTick);
    removeEventListener('resize', requestTick);
    removeEventListener('pageshow', requestTick);
    if (typeof motionQuery.removeEventListener === 'function') {
      motionQuery.removeEventListener('change', handleMotionChange);
    }
  };
}
