import { PORTFOLIO_CASES } from '../../shared/catalog.js';

function getDemoUrl(envKey) {
  const raw = import.meta.env?.[envKey];
  if (typeof raw !== 'string' || !raw.trim()) return '';
  try {
    const url = new URL(raw.trim());
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : '';
  } catch {
    return '';
  }
}

export function initPortfolio({ onSelectPreset }) {
  const container = document.querySelector('#portfolio-grid');
  if (!container) return;

  const fragment = document.createDocumentFragment();

  PORTFOLIO_CASES.forEach((item, index) => {
    const card = document.createElement('article');
    card.className = 'case-card reveal-item';
    card.style.setProperty('--delay', `${index * 100}ms`);

    const visual = document.createElement('div');
    visual.className = `case-visual ${item.accent}`;

    if (item.image) {
      const img = document.createElement('img');
      img.className = 'case-photo';
      img.src = item.image;
      img.alt = item.imageAlt || item.title;
      img.width = 640;
      img.height = 360;
      img.loading = 'lazy';
      img.decoding = 'async';
      visual.append(img);
    }

    const typeSpan = document.createElement('span');
    typeSpan.className = 'case-type';
    typeSpan.textContent = item.eventType;

    const symbolIcon = document.createElement('i');
    symbolIcon.className = `${item.iconClass} case-symbol`;
    symbolIcon.setAttribute('aria-hidden', 'true');

    visual.append(typeSpan, symbolIcon);

    const body = document.createElement('div');
    body.className = 'case-body';

    const title = document.createElement('h3');
    title.textContent = item.title;

    const summary = document.createElement('p');
    summary.textContent = item.summary;

    const tagList = document.createElement('div');
    tagList.className = 'tag-list';
    for (const mod of item.modules) {
      const tag = document.createElement('span');
      tag.className = 'tag';
      tag.textContent = mod;
      tagList.append(tag);
    }

    const actions = document.createElement('div');
    actions.className = 'case-actions';

    const presetBtn = document.createElement('button');
    presetBtn.type = 'button';
    presetBtn.className = 'cta';
    const presetIcon = document.createElement('i');
    presetIcon.className = 'fa-solid fa-arrow-right';
    presetIcon.setAttribute('aria-hidden', 'true');
    presetBtn.append(document.createTextNode('Cotizar algo así '), presetIcon);
    presetBtn.addEventListener('click', () => {
      onSelectPreset({
        eventType: item.eventType,
        packageId: item.recommendedPackage,
        addonIds: item.recommendedAddons,
      });
    });
    actions.append(presetBtn);

    const demoUrl = getDemoUrl(item.demoEnvKey);
    if (demoUrl) {
      const demoLink = document.createElement('a');
      demoLink.className = 'cta outline';
      demoLink.href = demoUrl;
      demoLink.target = '_blank';
      demoLink.rel = 'noopener noreferrer';
      const demoIcon = document.createElement('i');
      demoIcon.className = 'fa-solid fa-arrow-up-right-from-square';
      demoIcon.setAttribute('aria-hidden', 'true');
      demoLink.append(document.createTextNode('Ver demo pública '), demoIcon);
      actions.append(demoLink);
    } else {
      const note = document.createElement('span');
      note.className = 'demo-note';
      note.textContent = 'Demo disponible bajo solicitud';
      actions.append(note);
    }

    body.append(title, summary, tagList, actions);
    card.append(visual, body);
    fragment.append(card);
  });

  container.append(fragment);
}
