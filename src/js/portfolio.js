import { PORTFOLIO_CASES } from '../../shared/catalog.js';

const ALL_TAB_KEY = '__all__';

const SHORT_CATEGORY_LABELS = {
  'Cumpleaños o reunión familiar': 'Cumpleaños',
  'Congreso / Conferencia': 'Congresos',
  'Evento corporativo': 'Corporativo',
};

function getCategoryLabel(eventType) {
  return SHORT_CATEGORY_LABELS[eventType] || eventType;
}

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

  const categories = [
    { key: ALL_TAB_KEY, label: 'Todos' },
    ...Array.from(new Set(PORTFOLIO_CASES.map((item) => item.eventType))).map((eventType) => ({
      key: eventType,
      label: getCategoryLabel(eventType),
    })),
  ];

  let activeTab = ALL_TAB_KEY;
  let currentIdx = 0;
  let lightboxIdx = null;
  let lastTriggerEl = null;
  let scrollRaf = 0;

  function getFilteredCases() {
    if (activeTab === ALL_TAB_KEY) return PORTFOLIO_CASES;
    return PORTFOLIO_CASES.filter((item) => item.eventType === activeTab);
  }

  // --- Estructura del marco del carrusel ---
  const topbar = document.createElement('div');
  topbar.className = 'portfolio-topbar';

  const tabsEl = document.createElement('div');
  tabsEl.className = 'portfolio-tabs';
  tabsEl.setAttribute('role', 'tablist');
  tabsEl.setAttribute('aria-label', 'Filtrar proyectos por tipo de celebración');

  const metaRight = document.createElement('div');
  metaRight.className = 'portfolio-topbar-meta';

  const countBadge = document.createElement('span');
  countBadge.className = 'portfolio-count';
  countBadge.setAttribute('aria-live', 'polite');

  metaRight.append(countBadge);
  topbar.append(tabsEl, metaRight);

  const track = document.createElement('div');
  track.className = 'portfolio-track';
  track.setAttribute('role', 'region');
  track.setAttribute('aria-label', 'Carrusel de proyectos');
  track.tabIndex = 0;

  const footer = document.createElement('div');
  footer.className = 'portfolio-footer';

  const dotsEl = document.createElement('div');
  dotsEl.className = 'portfolio-dots';
  dotsEl.setAttribute('role', 'tablist');
  dotsEl.setAttribute('aria-label', 'Indicadores de proyecto');

  const navButtons = document.createElement('div');
  navButtons.className = 'portfolio-nav';

  const prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.className = 'portfolio-nav-btn';
  prevBtn.setAttribute('aria-label', 'Proyecto anterior');
  prevBtn.innerHTML = '<i class="fa-solid fa-chevron-left" aria-hidden="true"></i>';

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'portfolio-nav-btn';
  nextBtn.setAttribute('aria-label', 'Siguiente proyecto');
  nextBtn.innerHTML = '<i class="fa-solid fa-chevron-right" aria-hidden="true"></i>';

  navButtons.append(prevBtn, nextBtn);
  footer.append(dotsEl, navButtons);

  container.replaceChildren(topbar, track, footer);

  // --- Lightbox modal de expansión a pantalla completa ---
  const lightbox = document.createElement('div');
  lightbox.className = 'portfolio-lightbox';
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-modal', 'true');
  lightbox.setAttribute('aria-label', 'Vista ampliada del proyecto');
  lightbox.hidden = true;

  const lbClose = document.createElement('button');
  lbClose.type = 'button';
  lbClose.className = 'portfolio-lb-close';
  lbClose.setAttribute('aria-label', 'Cerrar vista ampliada');
  lbClose.innerHTML = '<i class="fa-solid fa-xmark" aria-hidden="true"></i>';

  const lbPrev = document.createElement('button');
  lbPrev.type = 'button';
  lbPrev.className = 'portfolio-lb-arrow portfolio-lb-arrow--prev';
  lbPrev.setAttribute('aria-label', 'Proyecto anterior');
  lbPrev.innerHTML = '<i class="fa-solid fa-chevron-left" aria-hidden="true"></i>';

  const lbNext = document.createElement('button');
  lbNext.type = 'button';
  lbNext.className = 'portfolio-lb-arrow portfolio-lb-arrow--next';
  lbNext.setAttribute('aria-label', 'Siguiente proyecto');
  lbNext.innerHTML = '<i class="fa-solid fa-chevron-right" aria-hidden="true"></i>';

  const lbDialog = document.createElement('div');
  lbDialog.className = 'portfolio-lb-content';

  const lbMediaWrap = document.createElement('div');
  lbMediaWrap.className = 'portfolio-lb-media';

  const lbImg = document.createElement('img');
  lbImg.className = 'portfolio-lb-img';
  lbMediaWrap.append(lbImg);

  const lbInfo = document.createElement('div');
  lbInfo.className = 'portfolio-lb-info';

  const lbMetaRow = document.createElement('div');
  lbMetaRow.className = 'portfolio-lb-meta';

  const lbBadge = document.createElement('span');
  lbBadge.className = 'portfolio-lb-badge';

  const lbCounter = document.createElement('span');
  lbCounter.className = 'portfolio-lb-counter';

  lbMetaRow.append(lbBadge, lbCounter);

  const lbTitle = document.createElement('h3');
  lbTitle.className = 'portfolio-lb-title';

  const lbSummary = document.createElement('p');
  lbSummary.className = 'portfolio-lb-summary';

  const lbTags = document.createElement('div');
  lbTags.className = 'portfolio-lb-tags';

  const lbActions = document.createElement('div');
  lbActions.className = 'portfolio-lb-actions';

  lbInfo.append(lbMetaRow, lbTitle, lbSummary, lbTags, lbActions);
  lbDialog.append(lbMediaWrap, lbInfo);
  lightbox.append(lbClose, lbPrev, lbDialog, lbNext);
  document.body.append(lightbox);

  function triggerPreset(item) {
    if (lightboxIdx !== null) {
      closeLightbox(false);
    }
    onSelectPreset({
      eventType: item.eventType,
      packageId: item.recommendedPackage,
      addonIds: item.recommendedAddons,
    });
  }

  function renderLightbox() {
    const items = getFilteredCases();
    if (lightboxIdx === null || !items[lightboxIdx]) return;

    const item = items[lightboxIdx];
    lbImg.src = item.image || '';
    lbImg.alt = item.imageAlt || item.title;

    lbBadge.innerHTML = '';
    const spark = document.createElement('span');
    spark.className = 'project-badge-spark';
    spark.setAttribute('aria-hidden', 'true');
    spark.textContent = '✦';
    lbBadge.append(spark, document.createTextNode(` ${item.eventType}`));

    lbCounter.textContent = `${lightboxIdx + 1} de ${items.length}`;
    lbTitle.textContent = item.title;
    lbSummary.textContent = item.summary;

    lbTags.replaceChildren();
    item.modules.forEach((mod) => {
      const tag = document.createElement('span');
      tag.className = 'portfolio-lb-tag';
      tag.textContent = mod;
      lbTags.append(tag);
    });

    lbActions.replaceChildren();

    const quoteBtn = document.createElement('button');
    quoteBtn.type = 'button';
    quoteBtn.className = 'cta';
    const quoteIcon = document.createElement('i');
    quoteIcon.className = 'fa-solid fa-arrow-right';
    quoteIcon.setAttribute('aria-hidden', 'true');
    quoteBtn.append(document.createTextNode('Cotizar algo así '), quoteIcon);
    quoteBtn.addEventListener('click', () => triggerPreset(item));
    lbActions.append(quoteBtn);

    const demoUrl = getDemoUrl(item.demoEnvKey);
    if (demoUrl) {
      const demoLink = document.createElement('a');
      demoLink.className = 'cta light';
      demoLink.href = demoUrl;
      demoLink.target = '_blank';
      demoLink.rel = 'noopener noreferrer';
      const demoIcon = document.createElement('i');
      demoIcon.className = 'fa-solid fa-arrow-up-right-from-square';
      demoIcon.setAttribute('aria-hidden', 'true');
      demoLink.append(document.createTextNode('Ver demo pública '), demoIcon);
      lbActions.append(demoLink);
    }

    const showArrows = items.length > 1;
    lbPrev.hidden = !showArrows;
    lbNext.hidden = !showArrows;
  }

  function openLightbox(index, triggerEl) {
    const items = getFilteredCases();
    if (!items[index]) return;
    lastTriggerEl = triggerEl || document.activeElement;
    lightboxIdx = index;
    renderLightbox();
    lightbox.hidden = false;
    document.body.classList.add('portfolio-lightbox-open');
    requestAnimationFrame(() => {
      lightbox.classList.add('is-open');
      lbClose.focus();
    });
  }

  function closeLightbox(restoreFocus = true) {
    if (lightboxIdx === null) return;
    lightboxIdx = null;
    lightbox.classList.remove('is-open');
    lightbox.hidden = true;
    document.body.classList.remove('portfolio-lightbox-open');
    if (restoreFocus && lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
    lastTriggerEl = null;
  }

  function stepLightbox(delta) {
    const items = getFilteredCases();
    if (lightboxIdx === null || items.length <= 1) return;
    lightboxIdx = (lightboxIdx + delta + items.length) % items.length;
    renderLightbox();
  }

  lbClose.addEventListener('click', (e) => {
    e.stopPropagation();
    closeLightbox();
  });

  lbPrev.addEventListener('click', (e) => {
    e.stopPropagation();
    stepLightbox(-1);
  });

  lbNext.addEventListener('click', (e) => {
    e.stopPropagation();
    stepLightbox(1);
  });

  lbDialog.addEventListener('click', (e) => {
    e.stopPropagation();
  });

  lightbox.addEventListener('click', () => {
    closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (lightboxIdx === null) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeLightbox();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepLightbox(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepLightbox(1);
    }
  });

  // --- Navegación y sincronización del carrusel ---
  function getStepWidth() {
    const firstCard = track.firstElementChild;
    if (!firstCard) return 0;
    const styles = getComputedStyle(track);
    const gap = parseFloat(styles.columnGap || styles.gap || '20') || 20;
    return firstCard.getBoundingClientRect().width + gap;
  }

  function syncDotsUi() {
    const dotButtons = dotsEl.querySelectorAll('.portfolio-dot');
    dotButtons.forEach((btn, idx) => {
      const isActive = idx === currentIdx;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });

    const cards = track.querySelectorAll('.project-card');
    cards.forEach((card, idx) => {
      card.classList.toggle('is-current', idx === currentIdx);
    });
  }

  function scrollToIndex(idx, behavior = 'smooth') {
    const items = getFilteredCases();
    if (items.length === 0) return;
    const bounded = Math.max(0, Math.min(idx, items.length - 1));
    currentIdx = bounded;
    const step = getStepWidth();
    if (step > 0) {
      track.scrollTo({
        left: bounded * step,
        behavior,
      });
    }
    syncDotsUi();
  }

  function handlePrev() {
    const items = getFilteredCases();
    if (items.length <= 1) return;
    const nextIndex = currentIdx > 0 ? currentIdx - 1 : items.length - 1;
    scrollToIndex(nextIndex);
  }

  function handleNext() {
    const items = getFilteredCases();
    if (items.length <= 1) return;
    const nextIndex = currentIdx < items.length - 1 ? currentIdx + 1 : 0;
    scrollToIndex(nextIndex);
  }

  prevBtn.addEventListener('click', handlePrev);
  nextBtn.addEventListener('click', handleNext);

  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    }
  });

  track.addEventListener(
    'scroll',
    () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        const step = getStepWidth();
        const items = getFilteredCases();
        if (step <= 0 || items.length === 0) return;
        const estimated = Math.round(track.scrollLeft / step);
        const bounded = Math.max(0, Math.min(estimated, items.length - 1));
        if (bounded !== currentIdx) {
          currentIdx = bounded;
          syncDotsUi();
        }
      });
    },
    { passive: true },
  );

  // Arrastre suave con mouse en escritorio (sin bloquear clics en botones/enlaces)
  let isDragging = false;
  let dragStartX = 0;
  let dragStartScroll = 0;
  let draggedDistance = 0;

  track.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    if (e.target.closest('button, a')) return;
    isDragging = true;
    dragStartX = e.clientX;
    dragStartScroll = track.scrollLeft;
    draggedDistance = 0;
    track.classList.add('is-dragging');
  });

  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartX;
    draggedDistance = Math.abs(dx);
    track.scrollLeft = dragStartScroll - dx;
  });

  window.addEventListener('pointerup', () => {
    if (!isDragging) return;
    isDragging = false;
    track.classList.remove('is-dragging');
  });

  // --- Renderizado de pestañas, tarjetas e indicadores ---
  function renderTabs() {
    tabsEl.replaceChildren();
    categories.forEach((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'tab';
      const isActive = activeTab === cat.key;
      btn.className = `portfolio-tab${isActive ? ' is-active' : ''}`;
      btn.setAttribute('aria-selected', String(isActive));
      btn.textContent = cat.label;
      btn.addEventListener('click', () => {
        if (activeTab === cat.key) return;
        activeTab = cat.key;
        currentIdx = 0;
        renderTabs();
        renderSlides();
      });
      tabsEl.append(btn);
    });
  }

  function createProjectCard(item, index) {
    const card = document.createElement('article');
    card.className = `project-card${index === currentIdx ? ' is-current' : ''}`;
    card.dataset.accent = item.accent || 'wine';

    // 1. Capa visual superior (100% en reposo -> 48% en hover/focus)
    const visual = document.createElement('div');
    visual.className = `project-visual ${item.accent || 'wine'}`;

    if (item.image) {
      const img = document.createElement('img');
      img.className = 'project-photo';
      img.src = item.image;
      img.alt = item.imageAlt || item.title;
      img.width = 640;
      img.height = 480;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.draggable = false;
      visual.append(img);
    }

    const vignette = document.createElement('div');
    vignette.className = 'project-vignette';
    vignette.setAttribute('aria-hidden', 'true');
    visual.append(vignette);

    // Badge superior izquierdo (estilo carrucel.txt con destello)
    const badge = document.createElement('span');
    badge.className = 'project-badge';
    const spark = document.createElement('span');
    spark.className = 'project-badge-spark';
    spark.setAttribute('aria-hidden', 'true');
    spark.textContent = '✦';
    badge.append(spark, document.createTextNode(` ${getCategoryLabel(item.eventType)}`));

    // Botón superior derecho para ampliar en lightbox
    const expandBtn = document.createElement('button');
    expandBtn.type = 'button';
    expandBtn.className = 'project-expand-btn';
    expandBtn.setAttribute('aria-label', `Ampliar vista de ${item.title}`);
    expandBtn.title = 'Ampliar vista';
    expandBtn.innerHTML = '<i class="fa-solid fa-up-right-and-down-left-from-center" aria-hidden="true"></i>';
    expandBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openLightbox(index, expandBtn);
    });

    // Pie en reposo (visible antes del hover; se oculta suavemente al desplegar el panel)
    const restingCaption = document.createElement('div');
    restingCaption.className = 'project-resting';

    const symbol = document.createElement('span');
    symbol.className = 'project-symbol';
    symbol.setAttribute('aria-hidden', 'true');
    const symbolIcon = document.createElement('i');
    symbolIcon.className = item.iconClass;
    symbol.append(symbolIcon);

    const restingText = document.createElement('div');
    restingText.className = 'project-resting-text';

    const restingTitle = document.createElement('strong');
    restingTitle.textContent = item.title;

    const restingHint = document.createElement('span');
    restingHint.textContent = `${item.modules.slice(0, 2).join(' · ')}`;

    restingText.append(restingTitle, restingHint);
    restingCaption.append(symbol, restingText);

    visual.append(badge, expandBtn, restingCaption);

    visual.addEventListener('click', () => {
      if (draggedDistance > 6) return;
      openLightbox(index, expandBtn);
    });

    // 2. Panel de información desplegable en hover/focus (estilo contenedores.txt)
    const drawer = document.createElement('div');
    drawer.className = 'project-drawer';

    const drawerHead = document.createElement('div');
    drawerHead.className = 'project-drawer-head';

    const title = document.createElement('h3');
    title.textContent = item.title;

    const summary = document.createElement('p');
    summary.textContent = item.summary;

    drawerHead.append(title, summary);

    const tagList = document.createElement('div');
    tagList.className = 'project-tags';
    item.modules.forEach((mod) => {
      const tag = document.createElement('span');
      tag.className = 'tag';
      tag.textContent = mod;
      tagList.append(tag);
    });

    const actions = document.createElement('div');
    actions.className = 'project-actions';

    const actionLeft = document.createElement('div');
    actionLeft.className = 'project-actions-group';

    const presetBtn = document.createElement('button');
    presetBtn.type = 'button';
    presetBtn.className = 'cta project-cta';
    presetBtn.textContent = 'Cotizar algo así';
    presetBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      triggerPreset(item);
    });
    actionLeft.append(presetBtn);

    const demoUrl = getDemoUrl(item.demoEnvKey);
    if (demoUrl) {
      const demoLink = document.createElement('a');
      demoLink.className = 'project-demo-link';
      demoLink.href = demoUrl;
      demoLink.target = '_blank';
      demoLink.rel = 'noopener noreferrer';
      demoLink.innerHTML = 'Demo <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>';
      actionLeft.append(demoLink);
    }

    // Botón circular con flecha giratoria -45deg en hover (firma de contenedores.txt)
    const arrowBtn = document.createElement('button');
    arrowBtn.type = 'button';
    arrowBtn.className = 'project-arrow-btn';
    arrowBtn.setAttribute('aria-label', `Cotizar un proyecto similar a ${item.title}`);
    arrowBtn.title = 'Cotizar algo así';
    arrowBtn.innerHTML = '<i class="fa-solid fa-arrow-right" aria-hidden="true"></i>';
    arrowBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      triggerPreset(item);
    });

    actions.append(actionLeft, arrowBtn);
    drawer.append(drawerHead, tagList, actions);

    card.append(visual, drawer);
    return card;
  }

  function renderSlides() {
    const items = getFilteredCases();
    track.dataset.count = String(items.length);
    countBadge.textContent = items.length === 1 ? '1 proyecto' : `${items.length} proyectos`;

    const frag = document.createDocumentFragment();
    items.forEach((item, index) => {
      frag.append(createProjectCard(item, index));
    });
    track.replaceChildren(frag);
    track.scrollTo({ left: 0, behavior: 'auto' });

    // Indicadores tipo píldora (estilo carrucel.txt)
    const dotsFrag = document.createDocumentFragment();
    items.forEach((item, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.role = 'tab';
      dot.className = `portfolio-dot${idx === currentIdx ? ' is-active' : ''}`;
      dot.setAttribute('aria-selected', String(idx === currentIdx));
      dot.setAttribute('aria-label', `Ir al proyecto ${idx + 1}: ${item.title}`);
      dot.addEventListener('click', () => scrollToIndex(idx));
      dotsFrag.append(dot);
    });
    dotsEl.replaceChildren(dotsFrag);

    const hasMultiple = items.length > 1;
    prevBtn.disabled = !hasMultiple;
    nextBtn.disabled = !hasMultiple;
    footer.classList.toggle('is-single', !hasMultiple);
  }

  renderTabs();
  renderSlides();
}
