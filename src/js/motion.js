function animateCounter(el, target, suffix = '', duration = 950) {
  const start = performance.now();
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  function frame(now) {
    const progress = Math.min(1, (now - start) / duration);
    const value = Math.round(target * easeOutCubic(progress));
    el.textContent = `${value}${suffix}`;
    if (progress < 1) {
      requestAnimationFrame(frame);
    }
  }

  requestAnimationFrame(frame);
}

export function initMotion() {
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  let reduceMotion = motionQuery.matches;

  const revealEls = Array.from(document.querySelectorAll('.reveal, .reveal-item'));
  const sections = Array.from(document.querySelectorAll('main section.section'));
  const chapterSections = Array.from(document.querySelectorAll('main section.chapter'));
  const counterEls = Array.from(document.querySelectorAll('[data-count-to]'));
  const organizeSection = document.querySelector('#organiza');

  function showAllImmediately() {
    document.documentElement.classList.remove('motion');
    revealEls.forEach((el) => el.classList.add('visible'));
    chapterSections.forEach((sec) => sec.classList.add('chapter-active'));
    counterEls.forEach((el) => {
      const target = Number(el.dataset.countTo || 0);
      const suffix = el.dataset.countSuffix || '';
      el.textContent = `${target}${suffix}`;
      el.dataset.counted = 'true';
    });
  }

  // Observador de visibilidad por sección: pausa animaciones infinitas fuera de pantalla
  let sectionObserver = null;
  if ('IntersectionObserver' in window) {
    sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle('in-view', entry.isIntersecting);
        });
      },
      { rootMargin: '80px 0px 80px 0px', threshold: 0.02 },
    );
    sections.forEach((sec) => sectionObserver.observe(sec));
  } else {
    sections.forEach((sec) => sec.classList.add('in-view'));
  }

  // Revelado progresivo de elementos
  let revealObserver = null;
  let chapterObserver = null;
  if (!reduceMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('motion');
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' },
    );
    revealEls.forEach((el) => revealObserver.observe(el));

  // Coreografía tipográfica reversible para capítulos 01–03 (entrada de izquierda a derecha)
    if (chapterSections.length > 0) {
      chapterSections.forEach((sec) => {
        const heading = sec.querySelector('.chapter-copy h2');
        if (!heading || heading.classList.contains('has-chars')) return;
        const text = (heading.textContent || '').trim();
        if (!text) return;

        heading.setAttribute('aria-label', text);
        heading.classList.add('has-chars');
        const frag = document.createDocumentFragment();
        Array.from(text).forEach((char, idx) => {
          const span = document.createElement('span');
          span.className = 'chapter-char';
          span.setAttribute('aria-hidden', 'true');
          span.style.setProperty('--char-i', String(idx));
          span.textContent = char === ' ' ? '\u00A0' : char;
          frag.append(span);
        });
        heading.replaceChildren(frag);
      });

      chapterObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.08) {
              entry.target.classList.add('chapter-active');
            } else if (!entry.isIntersecting) {
              entry.target.classList.remove('chapter-active');
            }
          });
        },
        { threshold: [0, 0.08] },
      );
      chapterSections.forEach((sec) => chapterObserver.observe(sec));
    }
  } else {
    showAllImmediately();
  }

  // Contadores editoriales en la escena de "Organiza" (una sola vez al entrar la sección)
  let counterObserver = null;
  if (!reduceMotion && 'IntersectionObserver' in window && counterEls.length > 0 && organizeSection) {
    counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          counterEls.forEach((el) => {
            if (el.dataset.counted === 'true') return;
            el.dataset.counted = 'true';
            const target = Number(el.dataset.countTo || 0);
            const suffix = el.dataset.countSuffix || '';
            animateCounter(el, target, suffix);
          });
          counterObserver.unobserve(organizeSection);
        });
      },
      { threshold: 0.3 },
    );
    counterObserver.observe(organizeSection);
  }

  // Interacción del puntero en el Hero (comportamiento original)
  const hero = document.querySelector('.hero');
  const mark = document.querySelector('.mark');
  let lastParticle = 0;

  const resetHeroPointer = () => {
    if (mark) {
      ['--mx', '--my', '--rot'].forEach((prop) => mark.style.removeProperty(prop));
    }
  };

  const onHeroPointerMove = (event) => {
    if (reduceMotion || !hero || !mark) return;
    if (window.scrollY > 120) {
      resetHeroPointer();
      return;
    }
    const rect = hero.getBoundingClientRect();
    mark.style.setProperty('--mx', `${(event.clientX - rect.left - rect.width / 2) * 0.024}px`);
    mark.style.setProperty('--my', `${(event.clientY - rect.top - rect.height / 2) * 0.035}px`);
    mark.style.setProperty('--rot', `${(event.clientX - rect.left - rect.width / 2) * 0.009}deg`);

    if (performance.now() - lastParticle > 70) {
      lastParticle = performance.now();
      const particle = document.createElement('i');
      particle.className = 'cursor-particle';
      particle.style.left = `${event.clientX}px`;
      particle.style.top = `${event.clientY}px`;
      document.body.append(particle);

      const cleanup = () => particle.remove();
      particle.addEventListener('animationend', cleanup, { once: true });
      setTimeout(cleanup, 1000);
    }
  };

  if (hero && mark && matchMedia('(pointer:fine)').matches) {
    hero.addEventListener('pointermove', onHeroPointerMove);
    hero.addEventListener('pointerleave', resetHeroPointer);
  }

  // Reacción dinámica si el usuario activa/desactiva prefers-reduced-motion en vivo
  const onMotionChange = (event) => {
    reduceMotion = event.matches;
    if (reduceMotion) {
      resetHeroPointer();
      showAllImmediately();
    }
  };

  if (typeof motionQuery.addEventListener === 'function') {
    motionQuery.addEventListener('change', onMotionChange);
  }

  // Genera el patrón QR ilustrativo de la sección "Celebra"
  const qr = document.querySelector('.qr');
  if (qr && qr.children.length === 0) {
    const fragment = document.createDocumentFragment();
    for (let y = 0; y < 17; y += 1) {
      for (let x = 0; x < 17; x += 1) {
        const cell = document.createElement('i');
        let isFinder = false;
        let isDark = false;
        for (const [ox, oy] of [
          [0, 0],
          [12, 0],
          [0, 12],
        ]) {
          if (x >= ox && x < ox + 5 && y >= oy && y < oy + 5) {
            isFinder = true;
            const dx = x - ox;
            const dy = y - oy;
            isDark = dx === 0 || dx === 4 || dy === 0 || dy === 4 || (dx === 2 && dy === 2);
          }
        }
        if (isFinder ? isDark : (x * 7 + y * 11 + x * y) % 5 < 2) {
          cell.className = 'on';
        }
        fragment.append(cell);
      }
    }
    qr.append(fragment);
  }

  return () => {
    sectionObserver?.disconnect();
    revealObserver?.disconnect();
    chapterObserver?.disconnect();
    counterObserver?.disconnect();
    resetHeroPointer();
    if (hero) {
      hero.removeEventListener('pointermove', onHeroPointerMove);
      hero.removeEventListener('pointerleave', resetHeroPointer);
    }
    if (typeof motionQuery.removeEventListener === 'function') {
      motionQuery.removeEventListener('change', onMotionChange);
    }
  };
}
