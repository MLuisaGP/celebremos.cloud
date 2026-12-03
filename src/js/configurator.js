import {
  ADDONS,
  COLOR_PALETTES,
  CUSTOM_PROJECT_DEPOSIT_MXN,
  DEPOSIT_RATIO,
  EVENT_TYPES,
  FREE_MODULES_INCLUDED,
  INVITATION_MODULES,
  IVA_RATE,
  PACKAGES,
  TYPOGRAPHY_OPTIONS,
  calculateModulesPricing,
  formatMxn,
  getFreeSectionsLimit,
} from '../../shared/catalog.js';

const EVENT_TYPE_ICONS = {
  Boda: 'fa-solid fa-heart',
  'XV años': 'fa-solid fa-crown',
  'Cumpleaños o reunión familiar': 'fa-solid fa-cake-candles',
  'Despedida / Shower': 'fa-solid fa-champagne-glasses',
  'Congreso / Conferencia': 'fa-solid fa-chalkboard-user',
  'Evento corporativo': 'fa-solid fa-building',
  Otro: 'fa-solid fa-wand-magic-sparkles',
};

const STEP_META = {
  1: { title: 'Cuéntanos sobre tu evento' },
  2: { title: 'Elige tu paquete ideal' },
  3: { title: 'Estilo visual de tu invitación' },
  4: { title: 'Secciones de tu invitación' },
  5: { title: 'App de fotos y videos en vivo' },
  6: { title: 'Tu total y forma de pago' },
};

const TOTAL_STEPS = 6;

function computeClientPreview({ packageId, moduleIds = [], addonIds = [], paymentMode = 'deposit' }) {
  const pkg = PACKAGES[packageId] || PACKAGES.pkg_esencial;
  const isCustom = !pkg.allowOnlinePayment || pkg.priceMxn === null;
  const customDepositMxn = typeof pkg.depositMxn === 'number' ? pkg.depositMxn : CUSTOM_PROJECT_DEPOSIT_MXN;
  const freeLimit = getFreeSectionsLimit(pkg.id);
  const modulesPricing = calculateModulesPricing(moduleIds, freeLimit);
  const items = [];

  if (!isCustom) {
    const regularPriceMxn =
      typeof pkg.regularPriceMxn === 'number' && pkg.regularPriceMxn > pkg.priceMxn
        ? pkg.regularPriceMxn
        : pkg.priceMxn;
    items.push({
      title: pkg.name,
      priceMxn: pkg.priceMxn,
      regularPriceMxn,
      savingsMxn: Math.max(0, regularPriceMxn - pkg.priceMxn),
      promoLabel: regularPriceMxn > pkg.priceMxn ? pkg.promoLabel || 'Promoción por fin de año' : null,
    });
  } else {
    items.push({
      title: `${pkg.name} (Apartado inicial)`,
      priceMxn: customDepositMxn,
      regularPriceMxn: customDepositMxn,
      savingsMxn: 0,
      promoLabel: null,
    });
  }

  if (modulesPricing.freeCount > 0) {
    items.push({
      title:
        modulesPricing.freeCount === 1
          ? '1 sección de invitación incluida'
          : `${modulesPricing.freeCount} secciones de invitación incluidas`,
      priceMxn: 0,
      regularPriceMxn: 0,
      savingsMxn: 0,
      promoLabel: null,
      badge: 'Gratis',
    });
  }

  for (const mod of modulesPricing.items) {
    if (!mod.isFree) {
      items.push({
        title: `Sección extra · ${mod.name}`,
        priceMxn: isCustom ? null : mod.chargedPriceMxn,
        regularPriceMxn: isCustom ? null : mod.chargedPriceMxn,
        savingsMxn: 0,
        promoLabel: null,
      });
    }
  }

  let addonsTotalMxn = 0;
  for (const id of addonIds) {
    const addon = ADDONS[id];
    if (addon) {
      const regularPriceMxn =
        typeof addon.regularPriceMxn === 'number' && addon.regularPriceMxn > addon.priceMxn
          ? addon.regularPriceMxn
          : addon.priceMxn;
      addonsTotalMxn += addon.priceMxn;
      items.push({
        title: addon.name,
        priceMxn: addon.priceMxn,
        regularPriceMxn,
        savingsMxn: Math.max(0, regularPriceMxn - addon.priceMxn),
        promoLabel: regularPriceMxn > addon.priceMxn ? addon.promoLabel || 'Promoción por fin de año' : null,
      });
    }
  }

  const totalMxn = isCustom
    ? customDepositMxn + addonsTotalMxn
    : items.reduce((acc, item) => acc + (item.priceMxn || 0), 0);

  const regularTotalMxn = isCustom
    ? items.reduce((acc, item) => acc + (item.regularPriceMxn || 0), 0)
    : items.reduce((acc, item) => acc + (item.regularPriceMxn ?? item.priceMxn ?? 0), 0);

  const savingsMxn = Math.max(0, regularTotalMxn - totalMxn);
  const promoApplied = savingsMxn > 0;
  const promoLabel = promoApplied
    ? items.find((item) => item.promoLabel)?.promoLabel || 'Promoción por fin de año'
    : null;

  const subtotalMxn = Math.round((totalMxn / (1 + IVA_RATE)) * 100) / 100;
  const ivaMxn = Math.round((totalMxn - subtotalMxn) * 100) / 100;
  const dueNowMxn = isCustom
    ? customDepositMxn + (addonsTotalMxn > 0 ? Math.round(addonsTotalMxn * DEPOSIT_RATIO) : 0)
    : paymentMode === 'deposit'
      ? Math.round(totalMxn * DEPOSIT_RATIO)
      : totalMxn;

  return {
    pkg,
    isCustom,
    customDepositMxn,
    modulesPricing,
    items,
    promoApplied,
    promoLabel,
    regularTotalMxn,
    savingsMxn,
    totalMxn,
    subtotalMxn,
    ivaMxn,
    dueNowMxn,
  };
}

function formatDateReadable(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return '';
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('es-MX', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function getMinAllowedEventDateIso(minDaysAhead = 3, now = new Date()) {
  const minDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + minDaysAhead + 1);
  const y = minDate.getFullYear();
  const m = String(minDate.getMonth() + 1).padStart(2, '0');
  const d = String(minDate.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isEventDateAfterMinDays(isoDate, minDaysAhead = 3, now = new Date()) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return false;
  const [year, month, day] = isoDate.split('-').map(Number);
  const selected = new Date(year, month - 1, day);
  if (
    selected.getFullYear() !== year ||
    selected.getMonth() !== month - 1 ||
    selected.getDate() !== day
  ) {
    return false;
  }
  const threshold = new Date(now.getFullYear(), now.getMonth(), now.getDate() + minDaysAhead);
  return selected.getTime() > threshold.getTime();
}

function bindMagicCardSpotlight(root) {
  if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.addEventListener('pointermove', (event) => {
    const target = event.target instanceof Element ? event.target.closest('[data-magic-card]') : null;
    if (!target) return;
    const rect = target.getBoundingClientRect();
    target.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    target.style.setProperty('--my', `${event.clientY - rect.top}px`);
  });
}

export function initConfigurator() {
  const packagesGrid = document.querySelector('#packages-grid');
  const quoteSection = document.querySelector('#cotizar');
  const modal = document.querySelector('#quote-modal');
  const modalBody = document.querySelector('#quote-modal-body');
  const modalTitle = document.querySelector('#quote-modal-title');
  const modalFoot = document.querySelector('#quote-modal-foot');
  const stepBadge = document.querySelector('#wizard-step-badge');
  const progressFill = document.querySelector('#wizard-progress-fill');
  const stepperList = document.querySelector('#wizard-stepper');
  const stepperBtns = Array.from(document.querySelectorAll('.stepper-btn'));
  const stepperStyleBtn = document.querySelector('#stepper-btn-style');
  const stepperSectionsLi = document.querySelector('#stepper-li-sections');
  const stepSections = Array.from(document.querySelectorAll('.wizard-step'));

  const form = document.querySelector('#quote-form');
  const eventTypeGrid = document.querySelector('#event-type-grid');
  const packageOptions = document.querySelector('#package-options');
  const styleStandardFields = document.querySelector('#style-standard-fields');
  const step3Heading = document.querySelector('#step3-heading');
  const step3Lead = document.querySelector('#step3-lead');
  const designVisionLabel = document.querySelector('#design-vision-label');
  const paletteOptions = document.querySelector('#palette-options');
  const paletteCustomWrap = document.querySelector('#palette-custom-wrap');
  const typographyOptions = document.querySelector('#typography-options');
  const typographyCustomWrap = document.querySelector('#typography-custom-wrap');
  const visionChips = document.querySelector('#vision-chips');
  const designVisionInput = document.querySelector('#designVision');

  const modulesGrid = document.querySelector('#modules-grid');
  const step4FreeLimitLabel = document.querySelector('#step4-free-limit-label');
  const modulesFreeCount = document.querySelector('#modules-free-count');
  const modulesExtraSummary = document.querySelector('#modules-extra-summary');
  const modulesMeterFill = document.querySelector('#modules-quota-meter-fill');
  const modulesEventLabel = document.querySelector('#modules-event-label');
  const modulesTotalCount = document.querySelector('#modules-total-count');
  const filterBtns = Array.from(document.querySelectorAll('[data-module-filter]'));

  const addonShowcase = document.querySelector('#app-addon-showcase');
  const addonCheckbox = document.querySelector('#addon-fotos');
  const payModeSection = document.querySelector('#pay-mode-section');
  const customPaymentNote = document.querySelector('#custom-payment-note');

  const eventRecap = document.querySelector('#wizard-event-recap');
  const styleRecap = document.querySelector('#wizard-style-recap');
  const summaryLines = document.querySelector('#summary-lines');
  const summaryPromoBanner = document.querySelector('#summary-promo-banner');
  const summaryPromoText = document.querySelector('#summary-promo-text');
  const summaryPromoSavings = document.querySelector('#summary-promo-savings');
  const summaryDueLabel = document.querySelector('#summary-due-label');
  const summaryDueAmount = document.querySelector('#summary-due-amount');
  const summaryTax = document.querySelector('#summary-tax-breakdown');
  const statusEl = document.querySelector('#form-status');

  const liveTotalBox = document.querySelector('#wizard-live-total');
  const liveOldAmount = document.querySelector('#wizard-live-old');
  const liveAmount = document.querySelector('#wizard-live-amount');
  const liveSub = document.querySelector('#wizard-live-sub');

  const btnOpenModal = document.querySelector('#btn-open-quote-modal');
  const btnCloseModal = document.querySelector('#btn-close-quote-modal');
  const btnPrev = document.querySelector('#btn-wizard-prev');
  const btnNext = document.querySelector('#btn-wizard-next');
  const btnWizardAddonSkip = document.querySelector('#btn-wizard-addon-skip');
  const btnWizardAddonInclude = document.querySelector('#btn-wizard-addon-include');
  const btnSendQuote = document.querySelector('#btn-send-quote');

  const successPanel = document.querySelector('#wizard-success');
  const successMessage = document.querySelector('#wizard-success-message');
  const successRecap = document.querySelector('#wizard-success-recap');
  const btnRestart = document.querySelector('#btn-wizard-restart');
  const btnDone = document.querySelector('#btn-wizard-done');

  if (!form || !modal || !eventTypeGrid || !packageOptions) {
    return { applyPreset: () => {}, openModal: () => {} };
  }

  bindMagicCardSpotlight(quoteSection);
  bindMagicCardSpotlight(modal);

  const eventDateInput = form.querySelector('#eventDate');
  if (eventDateInput) {
    eventDateInput.min = getMinAllowedEventDateIso(3);
  }

  let currentStep = 1;
  let lastFocusedEl = null;
  let hasRenderedSummary = false;
  let lastAmountText = '';
  let moduleFilter = 'recommended';
  let addonDecision = null; // null | 'include' | 'skip'

  const selectedModuleIds = [];

  if (modulesTotalCount) {
    modulesTotalCount.textContent = String(Object.keys(INVITATION_MODULES).length);
  }

  // 1. Renderizar tarjetas de paquetes en la sección #paquetes (Sección 4)
  if (packagesGrid) {
    const frag = document.createDocumentFragment();
    Object.values(PACKAGES).forEach((pkg, index) => {
      const card = document.createElement('article');
      card.className = pkg.id === 'pkg_qr' ? 'pkg-card featured reveal-item' : 'pkg-card reveal-item';
      card.style.setProperty('--delay', `${index * 95}ms`);

      const top = document.createElement('div');
      const meta = document.createElement('div');
      meta.className = 'pkg-top';
      const code = document.createElement('span');
      code.textContent = pkg.code;
      const badge = document.createElement('span');
      badge.className = 'pkg-badge';
      badge.textContent = pkg.badge;
      meta.append(code, badge);

      const title = document.createElement('h3');
      title.className = 'pkg-title';
      title.textContent = pkg.name;

      const sub = document.createElement('p');
      sub.className = 'pkg-sub';
      sub.textContent = pkg.tagline;

      const hasPromo =
        typeof pkg.regularPriceMxn === 'number' &&
        typeof pkg.priceMxn === 'number' &&
        pkg.regularPriceMxn > pkg.priceMxn;

      const priceBlock = document.createElement('div');
      priceBlock.className = 'pkg-price-block';

      if (hasPromo) {
        const promoRow = document.createElement('div');
        promoRow.className = 'pkg-price-promo-row';

        const oldPrice = document.createElement('del');
        oldPrice.className = 'pkg-price-old';
        oldPrice.textContent = `${formatMxn(pkg.regularPriceMxn)} MXN`;

        const savings = pkg.regularPriceMxn - pkg.priceMxn;
        const promoTag = document.createElement('span');
        promoTag.className = 'pkg-promo-tag';
        promoTag.textContent = `Fin de año · Ahorras ${formatMxn(savings)}`;

        promoRow.append(oldPrice, promoTag);
        priceBlock.append(promoRow);
      }

      const priceWrap = document.createElement('div');
      priceWrap.className = 'pkg-price';
      const priceStrong = document.createElement('strong');
      priceStrong.textContent = pkg.priceMxn !== null ? formatMxn(pkg.priceMxn) : 'A medida';
      const ivaSpan = document.createElement('span');
      ivaSpan.className = 'pkg-iva';
      ivaSpan.textContent =
        pkg.priceMxn !== null
          ? 'MXN · IVA incluido'
          : `Apartado ${formatMxn(pkg.depositMxn || CUSTOM_PROJECT_DEPOSIT_MXN)} MXN`;
      priceWrap.append(priceStrong, ivaSpan);
      priceBlock.append(priceWrap);

      const list = document.createElement('ul');
      list.className = 'pkg-list';
      for (const feat of pkg.features) {
        const li = document.createElement('li');
        const checkIcon = document.createElement('i');
        checkIcon.className = 'fa-solid fa-circle-check list-icon';
        checkIcon.setAttribute('aria-hidden', 'true');
        const textSpan = document.createElement('span');
        textSpan.textContent = feat;
        li.append(checkIcon, textSpan);
        list.append(li);
      }

      top.append(meta, title, sub, priceBlock, list);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = pkg.id === 'pkg_qr' ? 'cta light' : 'cta';
      const btnIcon = document.createElement('i');
      btnIcon.className = 'fa-solid fa-arrow-right';
      btnIcon.setAttribute('aria-hidden', 'true');
      btn.append(
        document.createTextNode(
          pkg.allowOnlinePayment ? `Elegir ${pkg.name.split('·')[0].trim()} ` : 'Platicar mi idea ',
        ),
        btnIcon,
      );
      btn.addEventListener('click', () => {
        applyPreset({ packageId: pkg.id });
      });

      card.append(top, btn);
      frag.append(card);
    });
    packagesGrid.append(frag);
  }

  // 2. Renderizar tarjetas interactivas de tipo de evento (Paso 1)
  const typeFrag = document.createDocumentFragment();
  EVENT_TYPES.forEach((type, idx) => {
    const isOther = type === 'Otro';
    const card = document.createElement(isOther ? 'div' : 'label');
    card.className = isOther ? 'event-type-card event-type-card-other' : 'event-type-card';

    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'eventType';
    input.value = type;
    input.checked = idx === 0;
    if (isOther) {
      input.setAttribute('aria-label', 'Otro tipo de evento');
    }

    const iconWrap = document.createElement('span');
    iconWrap.className = 'event-type-icon';
    iconWrap.setAttribute('aria-hidden', 'true');
    const icon = document.createElement('i');
    icon.className = EVENT_TYPE_ICONS[type] || 'fa-solid fa-wand-magic-sparkles';
    iconWrap.append(icon);

    const check = document.createElement('span');
    check.className = 'event-type-check';
    check.setAttribute('aria-hidden', 'true');
    check.innerHTML = '<i class="fa-solid fa-check"></i>';

    if (isOther) {
      const body = document.createElement('span');
      body.className = 'event-type-other-body';

      const text = document.createElement('span');
      text.className = 'event-type-name';
      text.textContent = type;

      const otherInput = document.createElement('input');
      otherInput.type = 'text';
      otherInput.id = 'eventTypeOther';
      otherInput.name = 'eventTypeOther';
      otherInput.className = 'event-type-other-input';
      otherInput.maxLength = 60;
      otherInput.placeholder = 'Escribe cuál (ej. Bautizo, Graduación)';
      otherInput.setAttribute('aria-label', 'Especifica otro tipo de evento');

      otherInput.addEventListener('focus', () => {
        if (!input.checked) {
          input.checked = true;
          renderModulesGrid();
          updateSummary();
        }
      });

      card.addEventListener('click', (event) => {
        if (!input.checked) {
          input.checked = true;
          renderModulesGrid();
          updateSummary();
        }
        if (event.target !== otherInput) {
          otherInput.focus();
        }
      });

      body.append(text, otherInput);
      card.append(input, iconWrap, body, check);
    } else {
      const text = document.createElement('span');
      text.className = 'event-type-name';
      text.textContent = type;
      card.append(input, iconWrap, text, check);
    }

    typeFrag.append(card);
  });
  eventTypeGrid.append(typeFrag);

  // 3. Renderizar tarjetas de paquetes en el modal (Paso 2)
  const optFrag = document.createDocumentFragment();
  for (const pkg of Object.values(PACKAGES)) {
    const label = document.createElement('label');
    label.className = pkg.id === 'pkg_qr' ? 'wizard-pkg-card magic-card recommended' : 'wizard-pkg-card magic-card';
    label.setAttribute('data-magic-card', '');

    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'packageId';
    input.value = pkg.id;
    input.checked = pkg.id === 'pkg_esencial';

    const head = document.createElement('div');
    head.className = 'wizard-pkg-head';
    const badge = document.createElement('span');
    badge.className = 'pkg-badge';
    badge.textContent = pkg.badge;
    const check = document.createElement('span');
    check.className = 'wizard-pkg-check';
    check.setAttribute('aria-hidden', 'true');
    check.innerHTML = '<i class="fa-solid fa-check"></i>';
    head.append(badge, check);

    const title = document.createElement('strong');
    title.className = 'wizard-pkg-name';
    title.textContent = pkg.name;

    const price = document.createElement('div');
    price.className = 'wizard-pkg-price';
    if (
      typeof pkg.regularPriceMxn === 'number' &&
      typeof pkg.priceMxn === 'number' &&
      pkg.regularPriceMxn > pkg.priceMxn
    ) {
      const oldSpan = document.createElement('del');
      oldSpan.className = 'wizard-pkg-price-old';
      oldSpan.textContent = formatMxn(pkg.regularPriceMxn);
      const savingsTag = document.createElement('span');
      savingsTag.className = 'pkg-promo-tag wizard-pkg-promo-tag';
      savingsTag.textContent = `Fin de año · Ahorras ${formatMxn(pkg.regularPriceMxn - pkg.priceMxn)}`;
      price.append(oldSpan, document.createTextNode(` ${formatMxn(pkg.priceMxn)} MXN`), savingsTag);
    } else {
      price.textContent = `Apartado ${formatMxn(pkg.depositMxn || CUSTOM_PROJECT_DEPOSIT_MXN)} MXN`;
    }

    const tagline = document.createElement('p');
    tagline.className = 'wizard-pkg-tagline';
    tagline.textContent = pkg.tagline;

    const feats = document.createElement('ul');
    feats.className = 'wizard-pkg-feats';
    pkg.features.slice(0, 3).forEach((feat) => {
      const li = document.createElement('li');
      const icon = document.createElement('i');
      icon.className = 'fa-solid fa-circle-check';
      icon.setAttribute('aria-hidden', 'true');
      const span = document.createElement('span');
      span.textContent = feat;
      li.append(icon, span);
      feats.append(li);
    });

    label.append(input, head, title, price, tagline, feats);
    optFrag.append(label);
  }
  packageOptions.append(optFrag);

  // 4. Renderizar paletas de colores (Paso 3)
  if (paletteOptions) {
    const palFrag = document.createDocumentFragment();
    COLOR_PALETTES.forEach((palette, idx) => {
      const label = document.createElement('label');
      label.className = 'palette-card';

      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'colorPalette';
      input.value = palette.id;
      input.checked = idx === 0;

      const top = document.createElement('div');
      top.className = 'palette-card-top';

      const swatches = document.createElement('span');
      swatches.className = 'palette-swatches';
      swatches.setAttribute('aria-hidden', 'true');

      if (palette.isCustom) {
        const sw = document.createElement('span');
        sw.className = 'palette-swatch palette-swatch--rainbow';
        swatches.append(sw);
      } else {
        palette.colors.forEach((hex) => {
          const sw = document.createElement('span');
          sw.className = 'palette-swatch';
          sw.style.backgroundColor = hex;
          swatches.append(sw);
        });
      }

      const check = document.createElement('span');
      check.className = 'palette-check';
      check.setAttribute('aria-hidden', 'true');
      check.innerHTML = '<i class="fa-solid fa-check"></i>';

      top.append(swatches, check);

      const name = document.createElement('span');
      name.className = 'palette-name';
      name.textContent = palette.name;

      const mood = document.createElement('span');
      mood.className = 'palette-mood';
      mood.textContent = palette.mood;

      label.append(input, top, name, mood);
      palFrag.append(label);
    });
    paletteOptions.append(palFrag);
  }

  // 5. Renderizar opciones de tipografía según el evento seleccionado (Paso 3)
  function isCustomPackageSelected() {
    return (form.querySelector('input[name="packageId"]:checked')?.value || 'pkg_esencial') === 'custom_project';
  }

  function getActiveSteps() {
    return isCustomPackageSelected() ? [1, 2, 3, 5, 6] : [1, 2, 3, 4, 5, 6];
  }

  function renderTypographyOptions() {
    if (!typographyOptions) return;
    const isCustomPkg = isCustomPackageSelected();
    const eventType = getSelectedEventType();
    const currentChecked = form.querySelector('input[name="typography"]:checked')?.value || '';
    const available = TYPOGRAPHY_OPTIONS.filter(
      (typo) =>
        (!typo.isCustom || isCustomPkg) &&
        (!Array.isArray(typo.eventTypes) || typo.eventTypes.includes(eventType)),
    );
    const list = available.length > 0 ? available : TYPOGRAPHY_OPTIONS.filter((t) => !t.isCustom);
    const validChecked = list.some((t) => t.id === currentChecked) ? currentChecked : list[0].id;

    typographyOptions.replaceChildren();
    const typoFrag = document.createDocumentFragment();
    list.forEach((typo) => {
      const label = document.createElement('label');
      label.className = 'typography-card';

      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'typography';
      input.value = typo.id;
      input.checked = typo.id === validChecked;

      const head = document.createElement('div');
      head.className = 'typography-card-head';

      const name = document.createElement('span');
      name.className = 'typography-name';
      name.textContent = typo.name;

      const check = document.createElement('span');
      check.className = 'palette-check';
      check.setAttribute('aria-hidden', 'true');
      check.innerHTML = '<i class="fa-solid fa-check"></i>';

      head.append(name, check);

      const sample = document.createElement('span');
      sample.className = [
        'typography-sample',
        typo.accentScript ? 'is-italic' : '',
        typo.isScript ? 'is-script' : '',
      ]
        .filter(Boolean)
        .join(' ');
      sample.style.fontFamily = typo.fontFamily;
      sample.textContent = typo.sample;

      const desc = document.createElement('span');
      desc.className = 'typography-desc';
      desc.textContent = typo.description;

      label.append(input, head, sample, desc);
      typoFrag.append(label);
    });
    typographyOptions.append(typoFrag);
  }

  function syncStepperVisibility() {
    const isCustomPkg = isCustomPackageSelected();
    if (stepperSectionsLi) stepperSectionsLi.hidden = isCustomPkg;
    stepperList?.classList.toggle('is-custom-steps', isCustomPkg);

    const activeSteps = getActiveSteps();
    stepperBtns.forEach((btn) => {
      const stepNum = Number(btn.dataset.gotoStep);
      const visibleIdx = activeSteps.indexOf(stepNum);
      const badgeNum = btn.querySelector('span');
      if (badgeNum && visibleIdx !== -1) {
        badgeNum.textContent = String(visibleIdx + 1);
      }
    });
  }

  function syncStep3ForPackage() {
    const isCustomPkg = isCustomPackageSelected();

    if (styleStandardFields) styleStandardFields.hidden = isCustomPkg;
    if (visionChips) visionChips.hidden = isCustomPkg;

    if (step3Heading) {
      step3Heading.textContent = isCustomPkg
        ? 'Cuéntanos qué es lo que quieres para tu proyecto a medida'
        : 'Define el estilo de tu invitación';
    }
    if (step3Lead) {
      step3Lead.textContent = isCustomPkg
        ? 'Al ser un diseño 100% a medida, descríbenos tu idea, estilo, funciones especiales o referencias y lo construiremos contigo desde cero.'
        : 'Selecciona tu paleta de colores, la tipografía que mejor refleje tu evento y cuéntanos cómo imaginas tu invitación.';
    }
    if (designVisionLabel) {
      designVisionLabel.textContent = isCustomPkg
        ? 'Describe a detalle cómo imaginas tu invitación a medida'
        : '3. Cuéntanos cómo te imaginas tu invitación';
    }
    if (stepperStyleBtn) {
      stepperStyleBtn.innerHTML = isCustomPkg ? '<span>3</span> Tu idea' : '<span>3</span> Estilo';
    }
    if (currentStep === 3 && modalTitle) {
      modalTitle.textContent = isCustomPkg ? 'Cuéntanos tu idea a medida' : STEP_META[3].title;
    }

    syncStepperVisibility();
    renderTypographyOptions();
  }

  // Chips de inspiración rápida para la visión de la invitación
  visionChips?.addEventListener('click', (event) => {
    const btn = event.target instanceof Element ? event.target.closest('[data-vision-append]') : null;
    if (!btn || !designVisionInput) return;
    const text = btn.getAttribute('data-vision-append') || '';
    const current = designVisionInput.value.trim();
    if (!current.toLowerCase().includes(text.toLowerCase())) {
      designVisionInput.value = current ? `${current}. ${text}` : text;
    }
    setFieldError('designVision', '');
    designVisionInput.focus();
    updateSummary();
  });

  // 6. Renderizar secciones de la invitación filtradas por tipo de evento (Paso 4)
  function getSelectedEventType() {
    return form.querySelector('input[name="eventType"]:checked')?.value || EVENT_TYPES[0];
  }

  function renderModulesGrid() {
    if (!modulesGrid) return;
    const eventType = getSelectedEventType();
    const selectedPkg = form.querySelector('input[name="packageId"]:checked')?.value || 'pkg_esencial';
    const freeLimit = getFreeSectionsLimit(selectedPkg);
    const pricing = calculateModulesPricing(selectedModuleIds, freeLimit);
    const pricingMap = new Map(pricing.items.map((item) => [item.id, item]));
    const showPaidTags = pricing.freeRemaining === 0;

    if (step4FreeLimitLabel) {
      step4FreeLimitLabel.textContent = `hasta ${freeLimit} secciones de la invitación GRATIS`;
    }
    if (modulesEventLabel) {
      modulesEventLabel.textContent = eventType;
    }

    const allModules = Object.values(INVITATION_MODULES);
    const filtered =
      moduleFilter === 'all'
        ? allModules
        : allModules.filter((mod) => mod.eventTypes.includes(eventType) || selectedModuleIds.includes(mod.id));

    // Mostrar primero las secciones favoritas para este tipo de evento
    const visibleModules = [...filtered].sort((a, b) => {
      const aFav = Array.isArray(a.favoriteFor) && a.favoriteFor.includes(eventType) ? 1 : 0;
      const bFav = Array.isArray(b.favoriteFor) && b.favoriteFor.includes(eventType) ? 1 : 0;
      return bFav - aFav;
    });

    modulesGrid.replaceChildren();
    const frag = document.createDocumentFragment();

    visibleModules.forEach((mod) => {
      const selectedInfo = pricingMap.get(mod.id);
      const isSelected = Boolean(selectedInfo);
      const isFree = Boolean(selectedInfo?.isFree);
      const isFavorite = Array.isArray(mod.favoriteFor) && mod.favoriteFor.includes(eventType);

      const card = document.createElement('label');
      card.className = [
        'module-card',
        isSelected ? 'is-selected' : '',
        isFree ? 'is-free' : '',
      ]
        .filter(Boolean)
        .join(' ');

      const input = document.createElement('input');
      input.type = 'checkbox';
      input.name = 'moduleIds';
      input.value = mod.id;
      input.checked = isSelected;
      input.addEventListener('change', () => {
        const idx = selectedModuleIds.indexOf(mod.id);
        if (input.checked && idx === -1) {
          selectedModuleIds.push(mod.id);
        } else if (!input.checked && idx !== -1) {
          selectedModuleIds.splice(idx, 1);
        }
        setFieldError('modulesSelection', '');
        renderModulesGrid();
        updateSummary();
      });

      const mainRow = document.createElement('div');
      mainRow.className = 'module-card-main';

      const iconWrap = document.createElement('span');
      iconWrap.className = 'module-icon';
      iconWrap.setAttribute('aria-hidden', 'true');
      const icon = document.createElement('i');
      icon.className = mod.icon;
      iconWrap.append(icon);

      const body = document.createElement('span');
      body.className = 'module-body';

      const head = document.createElement('span');
      head.className = 'module-head';

      const nameWrap = document.createElement('span');
      nameWrap.className = 'module-name-wrap';

      const name = document.createElement('span');
      name.className = 'module-name';
      name.textContent = mod.name;
      nameWrap.append(name);

      if (isFavorite) {
        const favTag = document.createElement('span');
        favTag.className = 'module-favorite-tag';
        favTag.innerHTML = '<i class="fa-solid fa-star" aria-hidden="true"></i> Favorito';
        nameWrap.append(favTag);
      }

      const badge = document.createElement('span');
      badge.className = 'module-price-badge';
      if (isSelected && isFree) {
        badge.classList.add('is-free-badge');
        badge.textContent = `Gratis (${selectedInfo.freeSlot}/${freeLimit})`;
      } else if (isSelected && !isFree) {
        badge.classList.add('is-paid-badge');
        badge.textContent = `+${formatMxn(mod.extraPriceMxn)}`;
      } else if (!showPaidTags) {
        badge.classList.add('is-free-badge');
        badge.textContent = 'Gratis';
      } else {
        badge.textContent = `+${formatMxn(mod.extraPriceMxn)}`;
      }

      head.append(nameWrap, badge);

      const desc = document.createElement('span');
      desc.className = 'module-desc';
      desc.textContent = mod.description;

      body.append(head, desc);
      mainRow.append(iconWrap, body);
      card.append(input, mainRow);

      frag.append(card);
    });

    modulesGrid.append(frag);

    // Actualizar barra de cuota de secciones gratis
    if (modulesFreeCount) {
      modulesFreeCount.textContent = `${pricing.freeCount} de ${freeLimit}`;
    }
    if (modulesExtraSummary) {
      modulesExtraSummary.textContent =
        pricing.paidCount > 0
          ? `${pricing.paidCount} extra${pricing.paidCount > 1 ? 's' : ''}: +${formatMxn(pricing.extraTotalMxn)} MXN`
          : 'Secciones extra: $0 MXN';
      modulesExtraSummary.classList.toggle('has-extras', pricing.paidCount > 0);
    }
    if (modulesMeterFill) {
      const pct = Math.min(100, Math.round((pricing.freeCount / freeLimit) * 100));
      modulesMeterFill.style.width = `${pct}%`;
    }
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      moduleFilter = btn.dataset.moduleFilter || 'recommended';
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderModulesGrid();
    });
  });

  // 7. Decisión explícita Incluir / Omitir para la App de fotos (Paso 5)
  function syncAddonShowcaseUi() {
    const isInclude = addonDecision === 'include';
    const isSkip = addonDecision === 'skip';
    if (addonCheckbox) addonCheckbox.checked = isInclude;

    addonShowcase?.classList.toggle('is-selected', isInclude);
    btnWizardAddonInclude?.classList.toggle('is-active', isInclude);
    btnWizardAddonInclude?.setAttribute('aria-pressed', String(isInclude));
    btnWizardAddonSkip?.classList.toggle('is-active', isSkip);
    btnWizardAddonSkip?.setAttribute('aria-pressed', String(isSkip));
  }

  function chooseAddonAndContinue(decision) {
    addonDecision = decision;
    setFieldError('addonDecision', '');
    syncAddonShowcaseUi();
    updateSummary();
    const activeSteps = getActiveSteps();
    const idx = activeSteps.indexOf(currentStep);
    if (idx !== -1 && idx < activeSteps.length - 1) {
      goToStep(activeSteps[idx + 1]);
    }
  }

  btnWizardAddonInclude?.addEventListener('click', () => {
    chooseAddonAndContinue('include');
  });

  btnWizardAddonSkip?.addEventListener('click', () => {
    chooseAddonAndContinue('skip');
  });

  function readPayload() {
    const eventType = getSelectedEventType();
    const eventTypeOther =
      eventType === 'Otro' ? (form.querySelector('#eventTypeOther')?.value || '').trim() : '';
    const selectedPkg = form.querySelector('input[name="packageId"]:checked')?.value || 'pkg_esencial';
    const isCustomPkg = selectedPkg === 'custom_project';
    const colorPalette = isCustomPkg
      ? 'otra_paleta'
      : form.querySelector('input[name="colorPalette"]:checked')?.value || COLOR_PALETTES[0].id;
    const colorPaletteCustom =
      !isCustomPkg && colorPalette === 'otra_paleta'
        ? (form.querySelector('#colorPaletteCustom')?.value || '').trim()
        : '';
    const typography = isCustomPkg
      ? 'otra_tipografia'
      : form.querySelector('input[name="typography"]:checked')?.value || TYPOGRAPHY_OPTIONS[0].id;
    const typographyCustom =
      !isCustomPkg && typography === 'otra_tipografia'
        ? (form.querySelector('#typographyCustom')?.value || '').trim()
        : '';
    const designVision = (designVisionInput?.value || '').trim();
    const paymentMode = form.querySelector('input[name="paymentMode"]:checked')?.value || 'deposit';
    const addonIds = addonDecision === 'include' && addonCheckbox ? [addonCheckbox.value] : [];

    return {
      website: form.querySelector('#website')?.value || '',
      eventType,
      eventTypeOther,
      eventDate: form.querySelector('#eventDate')?.value || '',
      eventName: (form.querySelector('#eventName')?.value || '').trim(),
      packageId: selectedPkg,
      colorPalette,
      colorPaletteCustom,
      typography,
      typographyCustom,
      designVision,
      moduleIds: isCustomPkg ? [] : [...selectedModuleIds],
      addonIds,
      paymentMode,
      clientName: (form.querySelector('#clientName')?.value || '').trim(),
      clientEmail: (form.querySelector('#clientEmail')?.value || '').trim(),
      clientPhone: (form.querySelector('#clientPhone')?.value || '').trim(),
      notes: (form.querySelector('#notes')?.value || '').trim(),
    };
  }

  function getEventTypeLabel(payload) {
    return payload.eventType === 'Otro' && payload.eventTypeOther
      ? payload.eventTypeOther
      : payload.eventType;
  }

  function getPaletteObj(id) {
    return COLOR_PALETTES.find((p) => p.id === id) || COLOR_PALETTES[0];
  }

  function getTypographyObj(id) {
    return TYPOGRAPHY_OPTIONS.find((t) => t.id === id) || TYPOGRAPHY_OPTIONS[0];
  }

  function setStatus(message, type = '') {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.className = `form-status wizard-status ${type}`.trim();
  }

  function setFieldError(fieldId, message = '') {
    const inputEl = form.querySelector(`#${fieldId}`);
    const errEl = form.querySelector(`#err-${fieldId}`);
    const hasError = Boolean(message);

    if (inputEl) {
      inputEl.classList.toggle('is-invalid', hasError);
      if (hasError) {
        inputEl.setAttribute('aria-invalid', 'true');
      } else {
        inputEl.removeAttribute('aria-invalid');
      }
    }
    if (errEl) {
      errEl.textContent = message;
      errEl.hidden = !hasError;
    }
  }

  function clearStepErrors(step) {
    if (step === 1) {
      setFieldError('eventTypeOther', '');
      setFieldError('eventName', '');
      setFieldError('eventDate', '');
    } else if (step === 3) {
      setFieldError('colorPaletteCustom', '');
      setFieldError('designVision', '');
    } else if (step === 4) {
      setFieldError('modulesSelection', '');
    } else if (step === 5) {
      setFieldError('addonDecision', '');
    } else if (step === 6) {
      setFieldError('clientName', '');
      setFieldError('clientEmail', '');
      setFieldError('clientPhone', '');
    }
  }

  function clearAllFieldErrors() {
    clearStepErrors(1);
    clearStepErrors(3);
    clearStepErrors(4);
    clearStepErrors(5);
    clearStepErrors(6);
  }

  function pulseElement(el) {
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el.classList.remove('summary-pop');
    requestAnimationFrame(() => {
      el.classList.add('summary-pop');
    });
  }

  function updateSummary() {
    const payload = readPayload();
    const preview = computeClientPreview(payload);

    // Campos custom condicionales en Paso 3
    if (paletteCustomWrap) {
      paletteCustomWrap.hidden = preview.isCustom || payload.colorPalette !== 'otra_paleta';
    }
    if (typographyCustomWrap) {
      typographyCustomWrap.hidden = preview.isCustom || payload.typography !== 'otra_tipografia';
    }

    syncAddonShowcaseUi();

    // Mostrar u ocultar modalidad de pago en Paso 6
    if (payModeSection) payModeSection.hidden = preview.isCustom;
    if (customPaymentNote) customPaymentNote.hidden = !preview.isCustom;

    // Resumen del evento en Paso 6
    if (eventRecap) {
      eventRecap.replaceChildren();
      const chips = [getEventTypeLabel(payload)];
      if (payload.eventName) chips.push(payload.eventName);
      const readableDate = formatDateReadable(payload.eventDate);
      if (readableDate) chips.push(readableDate);

      chips.forEach((chipText) => {
        const chip = document.createElement('span');
        chip.className = 'recap-chip';
        chip.textContent = chipText;
        eventRecap.append(chip);
      });
    }

    // Resumen visual (paleta + tipografía) en Paso 6 (solo si no es proyecto a medida)
    if (styleRecap) {
      styleRecap.replaceChildren();
      if (preview.isCustom) {
        styleRecap.hidden = true;
      } else {
        styleRecap.hidden = false;
        const paletteObj = getPaletteObj(payload.colorPalette);
        const typoObj = getTypographyObj(payload.typography);
        const paletteLabel =
          paletteObj.isCustom && payload.colorPaletteCustom
            ? payload.colorPaletteCustom
            : paletteObj.name;
        const typoLabel =
          typoObj.isCustom && payload.typographyCustom
            ? payload.typographyCustom
            : typoObj.name;

        const palRow = document.createElement('div');
        palRow.className = 'style-recap-row';
        const palKey = document.createElement('span');
        palKey.textContent = 'Paleta';
        const palVal = document.createElement('span');
        palVal.className = 'style-recap-val';
        if (!paletteObj.isCustom && paletteObj.colors.length) {
          const dots = document.createElement('span');
          dots.className = 'style-recap-dots';
          paletteObj.colors.forEach((hex) => {
            const dot = document.createElement('i');
            dot.style.backgroundColor = hex;
            dots.append(dot);
          });
          palVal.append(dots);
        }
        palVal.append(document.createTextNode(paletteLabel));
        palRow.append(palKey, palVal);

        const typoRow = document.createElement('div');
        typoRow.className = 'style-recap-row';
        const typoKey = document.createElement('span');
        typoKey.textContent = 'Tipografía';
        const typoVal = document.createElement('span');
        typoVal.className = 'style-recap-val';
        typoVal.textContent = typoLabel;
        typoRow.append(typoKey, typoVal);

        styleRecap.append(palRow, typoRow);
      }
    }

    // Líneas de desglose
    if (summaryLines) {
      summaryLines.innerHTML = '';
      preview.items.forEach((item, index) => {
        const li = document.createElement('li');
        if (hasRenderedSummary) {
          li.className = 'summary-line-enter';
          li.style.setProperty('--line-delay', `${index * 40}ms`);
        }
        const name = document.createElement('span');
        name.textContent = item.title;
        if (item.badge) {
          const tag = document.createElement('span');
          tag.className = 'summary-line-tag';
          tag.textContent = item.badge;
          name.append(tag);
        }
        const priceWrap = document.createElement('span');
        priceWrap.className = 'summary-line-price';
        if (item.savingsMxn > 0 && item.regularPriceMxn) {
          const oldEl = document.createElement('del');
          oldEl.className = 'summary-line-old';
          oldEl.textContent = formatMxn(item.regularPriceMxn);
          priceWrap.append(oldEl);
        }
        const price = document.createElement('strong');
        if (item.priceMxn === 0) {
          price.textContent = '$0 MXN';
        } else {
          price.textContent = item.priceMxn !== null ? `${formatMxn(item.priceMxn)} MXN` : 'A cotizar';
        }
        priceWrap.append(price);
        li.append(name, priceWrap);
        summaryLines.append(li);
      });
    }

    if (summaryPromoBanner) {
      summaryPromoBanner.hidden = !preview.promoApplied;
      if (preview.promoApplied) {
        if (summaryPromoText) {
          summaryPromoText.textContent = `${preview.promoLabel || 'Promoción por fin de año'} aplicada`;
        }
        if (summaryPromoSavings) {
          summaryPromoSavings.textContent = `-${formatMxn(preview.savingsMxn)} MXN`;
        }
      }
    }

    let nextAmountText = '';
    if (preview.isCustom) {
      if (summaryDueLabel) {
        summaryDueLabel.textContent =
          payload.addonIds.length > 0
            ? 'Apartado hoy ($1,000 proyecto + 50% App)'
            : 'Apartado para iniciar tu proyecto a medida';
      }
      nextAmountText = `${formatMxn(preview.dueNowMxn)} MXN`;
      if (summaryDueAmount) summaryDueAmount.textContent = nextAmountText;
      if (summaryTax) {
        summaryTax.textContent =
          payload.addonIds.length > 0
            ? `Apartado inicial: ${formatMxn(preview.dueNowMxn)} MXN · El resto del proyecto se cotiza contigo.`
            : 'Se aparta con $1,000 MXN para iniciar tu proyecto personalizado.';
      }
      if (liveOldAmount) {
        liveOldAmount.hidden = true;
        liveOldAmount.textContent = '';
      }
      if (liveAmount) liveAmount.textContent = `${formatMxn(preview.dueNowMxn)} MXN`;
      if (liveSub) liveSub.textContent = 'Apartado proyecto a medida';
    } else {
      const isDeposit = payload.paymentMode === 'deposit';
      if (summaryDueLabel) {
        summaryDueLabel.textContent = isDeposit
          ? 'Total a pagar hoy (50% anticipo)'
          : 'Total a pagar hoy (100% completo)';
      }
      nextAmountText = `${formatMxn(preview.dueNowMxn)} MXN`;
      if (summaryDueAmount) summaryDueAmount.textContent = nextAmountText;
      if (summaryTax) {
        summaryTax.textContent = `Total: ${formatMxn(preview.totalMxn)} MXN (Subtotal $${preview.subtotalMxn.toFixed(2)} + IVA 16% $${preview.ivaMxn.toFixed(2)})`;
      }
      if (liveOldAmount) {
        liveOldAmount.hidden = !preview.promoApplied;
        liveOldAmount.textContent = preview.promoApplied ? `${formatMxn(preview.regularTotalMxn)} MXN` : '';
      }
      if (liveAmount) liveAmount.textContent = `${formatMxn(preview.totalMxn)} MXN`;
      if (liveSub) {
        const savingsSuffix = preview.promoApplied ? ` · Ahorras ${formatMxn(preview.savingsMxn)}` : '';
        liveSub.textContent = isDeposit
          ? `Hoy: ${formatMxn(preview.dueNowMxn)} MXN (50%)${savingsSuffix}`
          : `Pago completo · IVA incluido${savingsSuffix}`;
      }
    }

    if (hasRenderedSummary && nextAmountText !== lastAmountText) {
      pulseElement(summaryDueAmount);
      pulseElement(liveAmount);
    }
    lastAmountText = nextAmountText;
    hasRenderedSummary = true;
  }

  function validateStep1Fields(payload) {
    clearStepErrors(1);
    let firstInvalidId = null;

    if (payload.eventType === 'Otro' && payload.eventTypeOther.length < 2) {
      setFieldError('eventTypeOther', 'Escribe qué tipo de evento vas a celebrar en la opción "Otro".');
      firstInvalidId ||= 'eventTypeOther';
    }

    if (payload.eventName.length <= 3) {
      setFieldError('eventName', 'El nombre del evento debe tener más de 3 caracteres.');
      firstInvalidId ||= 'eventName';
    } else if (payload.eventName.length >= 200) {
      setFieldError('eventName', 'El nombre del evento debe tener menos de 200 caracteres.');
      firstInvalidId ||= 'eventName';
    }

    if (payload.eventDate && !isEventDateAfterMinDays(payload.eventDate, 3)) {
      setFieldError('eventDate', 'La fecha estimada debe ser mayor a 3 días a partir de hoy.');
      firstInvalidId ||= 'eventDate';
    }

    return firstInvalidId;
  }

  function validateStep3Fields(payload) {
    clearStepErrors(3);
    let firstInvalidId = null;
    const isCustomPkg = payload.packageId === 'custom_project';

    if (!isCustomPkg && payload.colorPalette === 'otra_paleta' && payload.colorPaletteCustom.length < 2) {
      setFieldError('colorPaletteCustom', 'Cuéntanos qué colores o temática te gustaría usar.');
      firstInvalidId ||= 'colorPaletteCustom';
    }

    if (payload.designVision.length < 10) {
      setFieldError(
        'designVision',
        isCustomPkg
          ? 'Cuéntanos un poco más sobre qué es lo que quieres para tu proyecto a medida (mínimo 10 caracteres).'
          : 'Cuéntanos brevemente cómo te imaginas tu invitación (mínimo 10 caracteres).',
      );
      firstInvalidId ||= 'designVision';
    }

    return firstInvalidId;
  }

  function validateStep4Fields(payload) {
    clearStepErrors(4);
    if (payload.packageId === 'custom_project') return null;
    if (payload.moduleIds.length === 0) {
      const freeLimit = getFreeSectionsLimit(payload.packageId);
      setFieldError(
        'modulesSelection',
        `Selecciona al menos 1 sección de la invitación (tienes hasta ${freeLimit} totalmente gratis).`,
      );
      return 'modules-grid';
    }
    return null;
  }

  function validateStep5Fields() {
    clearStepErrors(5);
    if (addonDecision === null) {
      setFieldError('addonDecision', 'Elige si deseas incluir la App de fotos y videos u omitirla para continuar.');
      return 'btn-wizard-addon-include';
    }
    return null;
  }

  function validateStep6Fields(payload) {
    clearStepErrors(6);
    let firstInvalidId = null;

    if (payload.clientName.length < 2) {
      setFieldError('clientName', 'Por favor escribe tu nombre completo (mínimo 2 caracteres).');
      firstInvalidId ||= 'clientName';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(payload.clientEmail)) {
      setFieldError('clientEmail', 'Ingresa un correo electrónico válido.');
      firstInvalidId ||= 'clientEmail';
    }

    if (payload.clientPhone && !/^[0-9+\-\s()]{7,22}$/.test(payload.clientPhone)) {
      setFieldError('clientPhone', 'El formato de WhatsApp/teléfono no es válido.');
      firstInvalidId ||= 'clientPhone';
    }

    return firstInvalidId;
  }

  function validateStep(step) {
    const payload = readPayload();
    setStatus('');

    if (step === 1) {
      const firstInvalid = validateStep1Fields(payload);
      if (firstInvalid) {
        form.querySelector(`#${firstInvalid}`)?.focus();
        return false;
      }
    }

    if (step === 2) {
      if (!form.querySelector('input[name="packageId"]:checked')) {
        return false;
      }
    }

    if (step === 3) {
      const firstInvalid = validateStep3Fields(payload);
      if (firstInvalid) {
        form.querySelector(`#${firstInvalid}`)?.focus();
        return false;
      }
    }

    if (step === 4) {
      const firstInvalid = validateStep4Fields(payload);
      if (firstInvalid) {
        form.querySelector(`#${firstInvalid}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        return false;
      }
    }

    if (step === 5) {
      const firstInvalid = validateStep5Fields();
      if (firstInvalid) {
        form.querySelector(`#${firstInvalid}`)?.focus();
        return false;
      }
    }

    if (step === 6) {
      const stepsToCheck = isCustomPackageSelected() ? [1, 3, 5] : [1, 3, 4, 5];
      for (const s of stepsToCheck) {
        const validator =
          s === 1
            ? () => validateStep1Fields(payload)
            : s === 3
              ? () => validateStep3Fields(payload)
              : s === 4
                ? () => validateStep4Fields(payload)
                : () => validateStep5Fields();
        const invalidId = validator();
        if (invalidId) {
          goToStep(s, { skipValidation: true });
          validator();
          form.querySelector(`#${invalidId}`)?.focus();
          return false;
        }
      }

      const firstStep6Invalid = validateStep6Fields(payload);
      if (firstStep6Invalid) {
        form.querySelector(`#${firstStep6Invalid}`)?.focus();
        return false;
      }
    }

    return true;
  }

  function goToStep(targetStep, { skipValidation = false } = {}) {
    const activeSteps = getActiveSteps();
    let next = Math.min(TOTAL_STEPS, Math.max(1, targetStep));
    if (!activeSteps.includes(next)) {
      next = targetStep > currentStep ? 5 : 3;
    }

    const currentIndex = activeSteps.indexOf(currentStep);
    const nextIndex = activeSteps.indexOf(next);

    if (!skipValidation && nextIndex > currentIndex) {
      for (let i = currentIndex; i < nextIndex; i += 1) {
        if (!validateStep(activeSteps[i])) return false;
      }
    } else {
      setStatus('');
    }

    currentStep = next;

    stepSections.forEach((sec) => {
      const stepNum = Number(sec.dataset.step);
      const isActive = stepNum === currentStep;
      sec.hidden = !isActive;
      sec.classList.toggle('active', isActive);
    });

    stepperBtns.forEach((btn) => {
      const stepNum = Number(btn.dataset.gotoStep);
      const btnIdx = activeSteps.indexOf(stepNum);
      btn.classList.toggle('active', stepNum === currentStep);
      btn.classList.toggle('done', btnIdx !== -1 && btnIdx < nextIndex);
      if (stepNum === currentStep) {
        btn.setAttribute('aria-current', 'step');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    const visibleStepNum = nextIndex + 1;
    const visibleTotalSteps = activeSteps.length;

    if (stepBadge) stepBadge.textContent = `Paso ${visibleStepNum} de ${visibleTotalSteps}`;
    if (modalTitle) {
      const isCustomPkg = isCustomPackageSelected();
      modalTitle.textContent =
        currentStep === 3 && isCustomPkg
          ? 'Cuéntanos tu idea a medida'
          : STEP_META[currentStep]?.title || 'Simulemos tu cotización';
    }
    if (progressFill) progressFill.style.width = `${(visibleStepNum / visibleTotalSteps) * 100}%`;

    const isAppStep = currentStep === 5;
    const isLastStep = visibleStepNum === visibleTotalSteps;
    if (btnPrev) btnPrev.hidden = visibleStepNum === 1;
    if (btnNext) btnNext.hidden = isLastStep || isAppStep;
    if (btnWizardAddonSkip) btnWizardAddonSkip.hidden = !isAppStep;
    if (btnWizardAddonInclude) btnWizardAddonInclude.hidden = !isAppStep;
    if (btnSendQuote) btnSendQuote.hidden = !isLastStep;
    if (liveTotalBox) liveTotalBox.hidden = isLastStep;

    if (currentStep === 3) {
      syncStep3ForPackage();
    }
    if (currentStep === 4) {
      renderModulesGrid();
    }

    updateSummary();
    if (modalBody) modalBody.scrollTop = 0;
    return true;
  }

  function resetSuccessView() {
    if (successPanel) successPanel.hidden = true;
    form.hidden = false;
    if (modalFoot) modalFoot.hidden = false;
    setStatus('');
    clearAllFieldErrors();
  }

  function openModal({ step = 1 } = {}) {
    lastFocusedEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    resetSuccessView();
    syncStep3ForPackage();
    renderModulesGrid();
    goToStep(step, { skipValidation: true });
    modal.hidden = false;
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => {
      modal.classList.add('open');
      if (step === 1) {
        form.querySelector('#eventName')?.focus();
      } else {
        btnCloseModal?.focus();
      }
    });
  }

  function closeModal() {
    if (modal.hidden) return;
    modal.classList.remove('open');
    document.body.classList.remove('modal-open');
    const finish = () => {
      modal.hidden = true;
      lastFocusedEl?.focus();
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish();
    } else {
      setTimeout(finish, 200);
    }
  }

  async function postJson(url, payload, button, busyLabel) {
    const originalNodes = Array.from(button.childNodes);
    button.disabled = true;
    button.textContent = busyLabel;
    setStatus('');

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus(data.error || 'Ocurrió un problema al procesar tu solicitud. Intenta nuevamente.', 'err');
        return null;
      }
      return data;
    } catch {
      setStatus('No pudimos conectar con el servidor. Intenta de nuevo en unos momentos.', 'err');
      return null;
    } finally {
      button.disabled = false;
      button.replaceChildren(...originalNodes);
    }
  }

  function showSuccessState(payload, preview, message) {
    form.hidden = true;
    if (modalFoot) modalFoot.hidden = true;
    setStatus('');

    if (successMessage) {
      successMessage.textContent =
        message || '¡Tu cotización fue enviada con éxito! Revisa tu correo para ver el resumen.';
    }

    if (successRecap) {
      successRecap.replaceChildren();
      const rows = [
        ['Evento', `${payload.eventName} (${getEventTypeLabel(payload)})`],
        ['Paquete', preview.pkg.name],
      ];

      if (!preview.isCustom) {
        const paletteObj = getPaletteObj(payload.colorPalette);
        const typoObj = getTypographyObj(payload.typography);
        rows.push([
          'Estilo visual',
          `${paletteObj.isCustom && payload.colorPaletteCustom ? payload.colorPaletteCustom : paletteObj.name} · ${
            typoObj.isCustom && payload.typographyCustom ? payload.typographyCustom : typoObj.name
          }`,
        ]);
      }

      if (preview.modulesPricing.selectedCount > 0) {
        const parts = [];
        if (preview.modulesPricing.freeCount > 0) parts.push(`${preview.modulesPricing.freeCount} gratis`);
        if (preview.modulesPricing.paidCount > 0) {
          parts.push(`${preview.modulesPricing.paidCount} extra (+${formatMxn(preview.modulesPricing.extraTotalMxn)})`);
        }
        rows.push(['Secciones de la invitación', parts.join(' + ')]);
      }

      if (payload.addonIds.length > 0) {
        const addonPrice = formatMxn(ADDONS.addon_fotos_video.priceMxn);
        rows.push(['App de fotos y videos', `+${addonPrice} MXN`]);
      }

      if (preview.promoApplied) {
        rows.push([preview.promoLabel || 'Promoción por fin de año', `Ahorras ${formatMxn(preview.savingsMxn)} MXN`]);
      }

      if (preview.isCustom) {
        rows.push(['Apartado inicial', `${formatMxn(preview.dueNowMxn)} MXN`]);
      } else {
        rows.push(['Total estimado', `${formatMxn(preview.totalMxn)} MXN (IVA incluido)`]);
        rows.push([
          payload.paymentMode === 'deposit' ? 'Anticipo (50%)' : 'Pago completo (100%)',
          `${formatMxn(preview.dueNowMxn)} MXN`,
        ]);
      }

      rows.forEach(([label, val]) => {
        const row = document.createElement('div');
        row.className = 'success-recap-row';
        const l = document.createElement('span');
        l.textContent = label;
        const v = document.createElement('strong');
        v.textContent = val;
        row.append(l, v);
        successRecap.append(row);
      });
    }

    if (successPanel) successPanel.hidden = false;
    if (modalBody) modalBody.scrollTop = 0;
  }

  async function submitQuote() {
    if (!validateStep(6)) return;
    const payload = readPayload();
    const preview = computeClientPreview(payload);
    const result = await postJson('/api/checkout', payload, btnSendQuote, 'Iniciando pago seguro...');
    if (result?.ok && result.checkoutUrl) {
      window.location.href = result.checkoutUrl;
      return;
    }
    if (result?.ok) {
      showSuccessState(payload, preview, result.message);
    }
  }

  // Event listeners del modal y navegación
  btnOpenModal?.addEventListener('click', () => openModal({ step: 1 }));
  btnCloseModal?.addEventListener('click', closeModal);
  btnDone?.addEventListener('click', closeModal);

  btnRestart?.addEventListener('click', () => {
    resetSuccessView();
    goToStep(1, { skipValidation: true });
    form.querySelector('#eventName')?.focus();
  });

  modal.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) {
      closeModal();
    }
  });

  btnPrev?.addEventListener('click', () => {
    const activeSteps = getActiveSteps();
    const idx = activeSteps.indexOf(currentStep);
    if (idx > 0) goToStep(activeSteps[idx - 1], { skipValidation: true });
  });
  btnNext?.addEventListener('click', () => {
    const activeSteps = getActiveSteps();
    const idx = activeSteps.indexOf(currentStep);
    if (idx !== -1 && idx < activeSteps.length - 1) goToStep(activeSteps[idx + 1]);
  });
  btnSendQuote?.addEventListener('click', submitQuote);

  stepperBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (successPanel && !successPanel.hidden) return;
      const target = Number(btn.dataset.gotoStep);
      goToStep(target);
    });
  });

  form.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return;
    if (event.target instanceof HTMLTextAreaElement) return;
    event.preventDefault();
    if (currentStep < TOTAL_STEPS) {
      goToStep(currentStep + 1);
    } else {
      submitQuote();
    }
  });

  form.addEventListener('input', (event) => {
    if (event.target instanceof HTMLElement && event.target.id) {
      setFieldError(event.target.id, '');
    }
    updateSummary();
  });

  form.addEventListener('change', (event) => {
    if (event.target instanceof HTMLInputElement) {
      if (event.target.name === 'eventType') {
        if (event.target.value !== 'Otro') {
          setFieldError('eventTypeOther', '');
        }
        renderTypographyOptions();
        renderModulesGrid();
      }
      if (event.target.name === 'packageId') {
        syncStep3ForPackage();
        renderModulesGrid();
      }
      if (event.target.name === 'colorPalette' && event.target.value !== 'otra_paleta') {
        setFieldError('colorPaletteCustom', '');
      }
    }
    if (event.target instanceof HTMLElement && event.target.id) {
      setFieldError(event.target.id, '');
    }
    updateSummary();
  });

  // Botones externos que precargan y abren el simulador
  document.querySelector('#select-addon-cta')?.addEventListener('click', () => {
    addonDecision = 'include';
    syncAddonShowcaseUi();
    updateSummary();
    openModal({ step: 1 });
  });

  document.querySelector('#custom-idea-cta')?.addEventListener('click', (event) => {
    event.preventDefault();
    applyPreset({ packageId: 'custom_project', addonIds: [] });
  });

  function applyPreset({ eventType, packageId, addonIds } = {}) {
    if (eventType && EVENT_TYPES.includes(eventType)) {
      const typeRadio = form.querySelector(`input[name="eventType"][value="${CSS.escape(eventType)}"]`);
      if (typeRadio) typeRadio.checked = true;
    }
    if (packageId) {
      const radio = form.querySelector(`input[name="packageId"][value="${CSS.escape(packageId)}"]`);
      if (radio) radio.checked = true;
    }
    if (Array.isArray(addonIds) && addonCheckbox) {
      addonDecision = addonIds.includes(addonCheckbox.value) ? 'include' : null;
    }
    syncStep3ForPackage();
    syncAddonShowcaseUi();
    renderModulesGrid();
    updateSummary();
    openModal({ step: 1 });
  }

  syncStep3ForPackage();
  syncAddonShowcaseUi();
  renderModulesGrid();
  updateSummary();
  return { applyPreset, openModal };
}
