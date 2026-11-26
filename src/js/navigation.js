export function initNavigation() {
  const sections = Array.from(document.querySelectorAll('main > section[id]'));
  const railLinks = Array.from(document.querySelectorAll('.rail a'));
  const navLinks = Array.from(document.querySelectorAll('.links a'));
  const fill = document.querySelector('.rail-fill');
  const menuBtn = document.querySelector('.menu');
  const linksEl = document.querySelector('#links');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const parallaxEls = Array.from(document.querySelectorAll('.parallax'));

  let ticking = false;

  function updateScrollState() {
    let activeIndex = 0;
    const target = innerHeight * 0.42;

    sections.forEach((sec, idx) => {
      if (sec.getBoundingClientRect().top <= target) activeIndex = idx;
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

    if (fill && railLinks.length > 1) {
      const clamped = Math.min(activeIndex, railLinks.length - 1);
      fill.style.height = `${(clamped / (railLinks.length - 1)) * 290}px`;
    }

    if (!reduceMotion) {
      parallaxEls.forEach((el) => {
        const sec = el.closest('section');
        if (!sec) return;
        const rect = sec.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < innerHeight) {
          const offset = (innerHeight / 2 - (rect.top + rect.height / 2)) * Number(el.dataset.speed || 0.04);
          el.style.setProperty('--par', `${Math.max(-28, Math.min(28, offset))}px`);
        }
      });
    }

    ticking = false;
  }

  function requestTick() {
    if (!ticking) {
      requestAnimationFrame(updateScrollState);
      ticking = true;
    }
  }

  addEventListener('scroll', requestTick, { passive: true });
  addEventListener('resize', requestTick);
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
}
