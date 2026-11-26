export function initMotion() {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealEls = Array.from(document.querySelectorAll('.reveal'));

  if (!reduceMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('motion');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 },
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  const hero = document.querySelector('.hero');
  const mark = document.querySelector('.mark');

  if (hero && mark && !reduceMotion && matchMedia('(pointer:fine)').matches) {
    let lastParticle = 0;

    hero.addEventListener('pointermove', (event) => {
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
    });

    hero.addEventListener('pointerleave', () => {
      ['--mx', '--my', '--rot'].forEach((prop) => mark.style.removeProperty(prop));
    });
  }

  // Genera el patrón QR ilustrativo de la sección "Celebra"
  const qr = document.querySelector('.qr');
  if (qr) {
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
}
