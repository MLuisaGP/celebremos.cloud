import { ADDONS, DEPOSIT_RATIO, EVENT_TYPES, IVA_RATE, PACKAGES, formatMxn } from '../../shared/catalog.js';

const EVENT_TYPE_ICONS = {
  Boda: 'fa-solid fa-heart',
  'XV años': 'fa-solid fa-crown',
  'Cumpleaños o reunión familiar': 'fa-solid fa-cake-candles',
  'Despedida / Shower': 'fa-solid fa-champagne-glasses',
  'Evento empresarial': 'fa-solid fa-briefcase',
  Otro: 'fa-solid fa-wand-magic-sparkles',
};

const STEP_META = {
  1: { title: 'Cuéntanos sobre tu evento' },
  2: { title: 'Elige tu paquete ideal' },
  3: { title: 'Extras y forma de pago' },
  4: { title: 'Tu total y cotización' },
};

const TOTAL_STEPS = 4;

function computeClientPreview({ packageId, addonIds, paymentMode }) {
  const pkg = PACKAGES[packageId] || PACKAGES.pkg_esencial;
  const isCustom = !pkg.allowOnlinePayment || pkg.priceMxn === null;
  const items = [];

  if (!isCustom) {
    items.push({ title: pkg.name, priceMxn: pkg.priceMxn });
  } else {
    items.push({ title: pkg.name, priceMxn: null });
  }

  for (const id of addonIds) {
    const addon = ADDONS[id];
    if (addon) items.push({ title: addon.name, priceMxn: addon.priceMxn });
  }

  const totalMxn = isCustom
    ? 0
    : items.reduce((acc, item) => acc + (item.priceMxn || 0), 0);

  const subtotalMxn = isCustom ? 0 : Math.round((totalMxn / (1 + IVA_RATE)) * 100) / 100;
  const ivaMxn = isCustom ? 0 : Math.round((totalMxn - subtotalMxn) * 100) / 100;
  const dueNowMxn = isCustom
    ? 0
    : paymentMode === 'deposit'
      ? Math.round(totalMxn * DEPOSIT_RATIO)
      : totalMxn;

  return { pkg, isCustom, items, totalMxn, subtotalMxn, ivaMxn, dueNowMxn };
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

export function initConfigurator() {
  const packagesGrid = document.querySelector('#packages-grid');
  const modal = document.querySelector('#quote-modal');
  const modalBody = document.querySelector('#quote-modal-body');
  const modalTitle = document.querySelector('#quote-modal-title');
  const modalFoot = document.querySelector('#quote-modal-foot');
  const stepBadge = document.querySelector('#wizard-step-badge');
  const progressFill = document.querySelector('#wizard-progress-fill');
  const stepperBtns = Array.from(document.querySelectorAll('.stepper-btn'));
  const stepSections = Array.from(document.querySelectorAll('.wizard-step'));

  const form = document.querySelector('#quote-form');
  const eventTypeGrid = document.querySelector('#event-type-grid');
  const packageOptions = document.querySelector('#package-options');
  const addonCheckbox = document.querySelector('#addon-fotos');
  const addonStateLabel = document.querySelector('#addon-fotos-state');
  const payModeSection = document.querySelector('#pay-mode-section');
  const customPaymentNote = document.querySelector('#custom-payment-note');

  const eventRecap = document.querySelector('#wizard-event-recap');
  const summaryLines = document.querySelector('#summary-lines');
  const summaryDueLabel = document.querySelector('#summary-due-label');
  const summaryDueAmount = document.querySelector('#summary-due-amount');
  const summaryTax = document.querySelector('#summary-tax-breakdown');
  const statusEl = document.querySelector('#form-status');

  const liveTotalBox = document.querySelector('#wizard-live-total');
  const liveAmount = document.querySelector('#wizard-live-amount');
  const liveSub = document.querySelector('#wizard-live-sub');

  const btnOpenModal = document.querySelector('#btn-open-quote-modal');
  const btnOpenPreview = document.querySelector('#btn-open-quote-preview');
  const btnCloseModal = document.querySelector('#btn-close-quote-modal');
  const btnPrev = document.querySelector('#btn-wizard-prev');
  const btnNext = document.querySelector('#btn-wizard-next');
  const btnSendQuote = document.querySelector('#btn-send-quote');

  const successPanel = document.querySelector('#wizard-success');
  const successMessage = document.querySelector('#wizard-success-message');
  const successRecap = document.querySelector('#wizard-success-recap');
  const btnRestart = document.querySelector('#btn-wizard-restart');
  const btnDone = document.querySelector('#btn-wizard-done');

  if (!form || !modal || !eventTypeGrid || !packageOptions) {
    return { applyPreset: () => {}, openModal: () => {} };
  }

  const eventDateInput = form.querySelector('#eventDate');
  if (eventDateInput) {
    eventDateInput.min = getMinAllowedEventDateIso(3);
  }

  let currentStep = 1;
  let lastFocusedEl = null;
  let hasRenderedSummary = false;
  let lastAmountText = '';

  // 1. Renderizar tarjetas de paquetes en la sección #paquetes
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

      const priceWrap = document.createElement('div');
      priceWrap.className = 'pkg-price';
      const priceStrong = document.createElement('strong');
      priceStrong.textContent = pkg.priceMxn !== null ? formatMxn(pkg.priceMxn) : 'A medida';
      const ivaSpan = document.createElement('span');
      ivaSpan.className = 'pkg-iva';
      ivaSpan.textContent = pkg.priceMxn !== null ? 'MXN · IVA incluido' : 'Cotización personalizada';
      priceWrap.append(priceStrong, ivaSpan);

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

      top.append(meta, title, sub, priceWrap, list);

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
      otherInput.placeholder = 'Escribe cuál (ej. Bautizo)';
      otherInput.setAttribute('aria-label', 'Especifica otro tipo de evento');

      otherInput.addEventListener('focus', () => {
        if (!input.checked) {
          input.checked = true;
          updateSummary();
        }
      });

      card.addEventListener('click', (event) => {
        if (!input.checked) {
          input.checked = true;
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

  // 3. Renderizar tarjetas ricas de paquetes en el modal (Paso 2)
  const optFrag = document.createDocumentFragment();
  for (const pkg of Object.values(PACKAGES)) {
    const label = document.createElement('label');
    label.className = pkg.id === 'pkg_qr' ? 'wizard-pkg-card recommended' : 'wizard-pkg-card';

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
    price.textContent = pkg.priceMxn !== null ? `${formatMxn(pkg.priceMxn)} MXN` : 'Cotización a medida';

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

  function readPayload() {
    const eventType = form.querySelector('input[name="eventType"]:checked')?.value || EVENT_TYPES[0];
    const eventTypeOther =
      eventType === 'Otro' ? (form.querySelector('#eventTypeOther')?.value || '').trim() : '';
    const selectedPkg = form.querySelector('input[name="packageId"]:checked')?.value || 'pkg_esencial';
    const paymentMode = form.querySelector('input[name="paymentMode"]:checked')?.value || 'deposit';
    const addonIds = addonCheckbox?.checked ? [addonCheckbox.value] : [];

    return {
      website: form.querySelector('#website')?.value || '',
      eventType,
      eventTypeOther,
      eventDate: form.querySelector('#eventDate')?.value || '',
      eventName: (form.querySelector('#eventName')?.value || '').trim(),
      packageId: selectedPkg,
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
    } else if (step === 4) {
      setFieldError('clientName', '');
      setFieldError('clientEmail', '');
      setFieldError('clientPhone', '');
    }
  }

  function clearAllFieldErrors() {
    clearStepErrors(1);
    clearStepErrors(4);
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

    // Estado visual del addon
    if (addonStateLabel && addonCheckbox) {
      addonStateLabel.textContent = addonCheckbox.checked ? 'Agregado ✓' : 'Agregar';
    }

    // Mostrar u ocultar modalidad de pago si es proyecto a medida
    if (payModeSection) payModeSection.hidden = preview.isCustom;
    if (customPaymentNote) customPaymentNote.hidden = !preview.isCustom;

    // Resumen del evento en Paso 4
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

    // Líneas de desglose
    if (summaryLines) {
      summaryLines.innerHTML = '';
      preview.items.forEach((item, index) => {
        const li = document.createElement('li');
        if (hasRenderedSummary) {
          li.className = 'summary-line-enter';
          li.style.setProperty('--line-delay', `${index * 45}ms`);
        }
        const name = document.createElement('span');
        name.textContent = item.title;
        const price = document.createElement('strong');
        price.textContent = item.priceMxn !== null ? `${formatMxn(item.priceMxn)} MXN` : 'A cotizar';
        li.append(name, price);
        summaryLines.append(li);
      });
    }

    let nextAmountText = '';
    if (preview.isCustom) {
      if (summaryDueLabel) summaryDueLabel.textContent = 'Proyecto 100% personalizado';
      nextAmountText = 'Cotización a medida';
      if (summaryDueAmount) summaryDueAmount.textContent = nextAmountText;
      if (summaryTax) {
        summaryTax.textContent = 'Envíanos tu idea y diseñamos una propuesta exacta para tu evento.';
      }
      if (liveAmount) liveAmount.textContent = 'A medida';
      if (liveSub) liveSub.textContent = 'Propuesta personalizada';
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
      if (liveAmount) liveAmount.textContent = `${formatMxn(preview.totalMxn)} MXN`;
      if (liveSub) {
        liveSub.textContent = isDeposit
          ? `Hoy: ${formatMxn(preview.dueNowMxn)} MXN (50%)`
          : 'Pago completo · IVA incluido';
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

  function validateStep4Fields(payload) {
    clearStepErrors(4);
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

    if (step === 4) {
      const firstStep1Invalid = validateStep1Fields(payload);
      if (firstStep1Invalid) {
        goToStep(1, { skipValidation: true });
        validateStep1Fields(payload);
        form.querySelector(`#${firstStep1Invalid}`)?.focus();
        return false;
      }
      const firstStep4Invalid = validateStep4Fields(payload);
      if (firstStep4Invalid) {
        form.querySelector(`#${firstStep4Invalid}`)?.focus();
        return false;
      }
    }

    return true;
  }

  function goToStep(targetStep, { skipValidation = false } = {}) {
    const next = Math.min(TOTAL_STEPS, Math.max(1, targetStep));
    if (!skipValidation && next > currentStep) {
      for (let s = currentStep; s < next; s += 1) {
        if (!validateStep(s)) return false;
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
      btn.classList.toggle('active', stepNum === currentStep);
      btn.classList.toggle('done', stepNum < currentStep);
      if (stepNum === currentStep) {
        btn.setAttribute('aria-current', 'step');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    if (stepBadge) stepBadge.textContent = `Paso ${currentStep} de ${TOTAL_STEPS}`;
    if (modalTitle) modalTitle.textContent = STEP_META[currentStep]?.title || 'Simulemos tu cotización';
    if (progressFill) progressFill.style.width = `${(currentStep / TOTAL_STEPS) * 100}%`;

    if (btnPrev) btnPrev.hidden = currentStep === 1;
    if (btnNext) btnNext.hidden = currentStep === TOTAL_STEPS;
    if (btnSendQuote) btnSendQuote.hidden = currentStep !== TOTAL_STEPS;
    if (liveTotalBox) liveTotalBox.hidden = currentStep === TOTAL_STEPS;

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
      if (payload.addonIds.length > 0) {
        rows.push(['Módulo extra', 'App de fotos y videos (+$3,500 MXN)']);
      }
      rows.push([
        'Total estimado',
        preview.isCustom ? 'Cotización a medida' : `${formatMxn(preview.totalMxn)} MXN (IVA incluido)`,
      ]);
      if (!preview.isCustom) {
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
    if (!validateStep(4)) return;
    const payload = readPayload();
    const preview = computeClientPreview(payload);
    const result = await postJson('/api/quote', payload, btnSendQuote, 'Realizando cotización...');
    if (result?.ok) {
      showSuccessState(payload, preview, result.message);
    }
  }

  // Event listeners del modal y navegación
  btnOpenModal?.addEventListener('click', () => openModal({ step: 1 }));
  btnOpenPreview?.addEventListener('click', () => openModal({ step: 1 }));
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

  btnPrev?.addEventListener('click', () => goToStep(currentStep - 1, { skipValidation: true }));
  btnNext?.addEventListener('click', () => goToStep(currentStep + 1));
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
    if (event.target instanceof HTMLInputElement && event.target.name === 'eventType' && event.target.value !== 'Otro') {
      setFieldError('eventTypeOther', '');
    }
    if (event.target instanceof HTMLElement && event.target.id) {
      setFieldError(event.target.id, '');
    }
    updateSummary();
  });

  // Botones externos que precargan y abren el simulador
  document.querySelector('#select-addon-cta')?.addEventListener('click', () => {
    if (addonCheckbox) addonCheckbox.checked = true;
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
      addonCheckbox.checked = addonIds.includes(addonCheckbox.value);
    }
    updateSummary();
    openModal({ step: 1 });
  }

  updateSummary();
  return { applyPreset, openModal };
}
