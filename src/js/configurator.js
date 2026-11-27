import { ADDONS, DEPOSIT_RATIO, EVENT_TYPES, IVA_RATE, PACKAGES, formatMxn } from '../../shared/catalog.js';

const EVENT_TYPE_ICONS = {
  Boda: 'fa-solid fa-heart',
  'XV años': 'fa-solid fa-crown',
  'Cumpleaños o reunión familiar': 'fa-solid fa-cake-candles',
  'Despedida / Shower': 'fa-solid fa-champagne-glasses',
  'Evento empresarial': 'fa-solid fa-briefcase',
  Otro: 'fa-solid fa-sparkles',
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

  const launcherMode = document.querySelector('#launcher-preview-mode');
  const launcherPkg = document.querySelector('#launcher-preview-pkg');
  const launcherAmount = document.querySelector('#launcher-preview-amount');
  const launcherMeta = document.querySelector('#launcher-preview-meta');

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
    const label = document.createElement('label');
    label.className = 'event-type-card';

    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'eventType';
    input.value = type;
    input.checked = idx === 0;

    const icon = document.createElement('i');
    icon.className = EVENT_TYPE_ICONS[type] || 'fa-solid fa-sparkles';
    icon.setAttribute('aria-hidden', 'true');

    const text = document.createElement('span');
    text.textContent = type;

    label.append(input, icon, text);
    typeFrag.append(label);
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
    const selectedPkg = form.querySelector('input[name="packageId"]:checked')?.value || 'pkg_esencial';
    const paymentMode = form.querySelector('input[name="paymentMode"]:checked')?.value || 'deposit';
    const addonIds = addonCheckbox?.checked ? [addonCheckbox.value] : [];

    return {
      website: form.querySelector('#website')?.value || '',
      eventType,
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

  function setStatus(message, type = '') {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.className = `form-status wizard-status ${type}`.trim();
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
      const chips = [payload.eventType];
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
      if (launcherMode) launcherMode.textContent = 'A medida';
      if (launcherPkg) launcherPkg.textContent = preview.pkg.name;
      if (launcherAmount) launcherAmount.textContent = 'Personalizado';
      if (launcherMeta) launcherMeta.textContent = 'Propuesta diseñada según el alcance de tu evento';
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
      if (launcherMode) launcherMode.textContent = isDeposit ? '50% anticipo' : '100% completo';
      if (launcherPkg) {
        launcherPkg.textContent =
          payload.addonIds.length > 0 ? `${preview.pkg.name} + App Fotos` : preview.pkg.name;
      }
      if (launcherAmount) launcherAmount.textContent = `${formatMxn(preview.dueNowMxn)} MXN`;
      if (launcherMeta) {
        launcherMeta.textContent = `Total paquete: ${formatMxn(preview.totalMxn)} MXN (IVA incluido)`;
      }
    }

    if (hasRenderedSummary && nextAmountText !== lastAmountText) {
      pulseElement(summaryDueAmount);
      pulseElement(liveAmount);
    }
    lastAmountText = nextAmountText;
    hasRenderedSummary = true;
  }

  function validateStep(step) {
    const payload = readPayload();
    if (step === 1) {
      if (payload.eventName.length < 2) {
        setStatus('Escribe el nombre de tu evento para continuar al siguiente paso.', 'err');
        form.querySelector('#eventName')?.focus();
        return false;
      }
    }
    if (step === 4) {
      if (payload.eventName.length < 2) {
        setStatus('Por favor escribe el nombre de tu evento en el Paso 1.', 'err');
        goToStep(1, { skipValidation: true });
        form.querySelector('#eventName')?.focus();
        return false;
      }
      if (payload.clientName.length < 2) {
        setStatus('Por favor escribe tu nombre para enviarte la cotización.', 'err');
        form.querySelector('#clientName')?.focus();
        return false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(payload.clientEmail)) {
        setStatus('Ingresa un correo electrónico válido.', 'err');
        form.querySelector('#clientEmail')?.focus();
        return false;
      }
      if (payload.clientPhone && !/^[0-9+\-\s()]{7,22}$/.test(payload.clientPhone)) {
        setStatus('El formato de WhatsApp/teléfono no es válido.', 'err');
        form.querySelector('#clientPhone')?.focus();
        return false;
      }
    }
    setStatus('');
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
        ['Evento', `${payload.eventName} (${payload.eventType})`],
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

  form.addEventListener('input', updateSummary);
  form.addEventListener('change', updateSummary);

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
