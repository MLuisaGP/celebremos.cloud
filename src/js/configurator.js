import { ADDONS, DEPOSIT_RATIO, EVENT_TYPES, IVA_RATE, PACKAGES, formatMxn } from '../../shared/catalog.js';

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

export function initConfigurator() {
  const packagesGrid = document.querySelector('#packages-grid');
  const eventTypeSelect = document.querySelector('#eventType');
  const packageOptions = document.querySelector('#package-options');
  const addonCheckbox = document.querySelector('#addon-fotos');
  const payModeGroup = document.querySelector('#pay-mode-group');
  const summaryLines = document.querySelector('#summary-lines');
  const summaryDueLabel = document.querySelector('#summary-due-label');
  const summaryDueAmount = document.querySelector('#summary-due-amount');
  const summaryTax = document.querySelector('#summary-tax-breakdown');
  const btnSendQuote = document.querySelector('#btn-send-quote');
  const statusEl = document.querySelector('#form-status');
  const form = document.querySelector('#quote-form');

  if (!form || !eventTypeSelect || !packageOptions) {
    return { applyPreset: () => {} };
  }

  // Poblar tipos de evento
  for (const type of EVENT_TYPES) {
    const opt = document.createElement('option');
    opt.value = type;
    opt.textContent = type;
    eventTypeSelect.append(opt);
  }

  // Renderizar tarjetas de paquetes en la sección #paquetes
  if (packagesGrid) {
    const frag = document.createDocumentFragment();
    for (const pkg of Object.values(PACKAGES)) {
      const card = document.createElement('article');
      card.className = pkg.id === 'pkg_qr' ? 'pkg-card featured' : 'pkg-card';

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
    }
    packagesGrid.append(frag);
  }

  // Renderizar radios de paquetes en el cotizador
  const optFrag = document.createDocumentFragment();
  for (const pkg of Object.values(PACKAGES)) {
    const label = document.createElement('label');
    label.className = 'choice-card';

    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'packageId';
    input.value = pkg.id;
    input.checked = pkg.id === 'pkg_esencial';

    const title = document.createElement('strong');
    title.textContent = pkg.name;

    const price = document.createElement('span');
    price.textContent = pkg.priceMxn !== null ? `${formatMxn(pkg.priceMxn)} MXN (IVA inc.)` : 'Cotización personalizada';

    label.append(input, title, price);
    optFrag.append(label);
  }
  packageOptions.append(optFrag);

  function readPayload() {
    const selectedPkg = form.querySelector('input[name="packageId"]:checked')?.value || 'pkg_esencial';
    const paymentMode = form.querySelector('input[name="paymentMode"]:checked')?.value || 'deposit';
    const addonIds = addonCheckbox?.checked ? [addonCheckbox.value] : [];

    return {
      website: form.querySelector('#website')?.value || '',
      eventType: eventTypeSelect.value,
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
    statusEl.className = `form-status ${type}`.trim();
  }

  function updateSummary() {
    const payload = readPayload();
    const preview = computeClientPreview(payload);

    if (summaryLines) {
      summaryLines.innerHTML = '';
      for (const item of preview.items) {
        const li = document.createElement('li');
        const name = document.createElement('span');
        name.textContent = item.title;
        const price = document.createElement('strong');
        price.textContent = item.priceMxn !== null ? `${formatMxn(item.priceMxn)} MXN` : 'A cotizar';
        li.append(name, price);
        summaryLines.append(li);
      }
    }

    if (payModeGroup) {
      payModeGroup.hidden = preview.isCustom;
    }

    if (preview.isCustom) {
      if (summaryDueLabel) summaryDueLabel.textContent = 'Proyecto 100% personalizado';
      if (summaryDueAmount) summaryDueAmount.textContent = 'Cotización a medida';
      if (summaryTax) {
        summaryTax.textContent = 'Envíanos tu idea y diseñamos una propuesta exacta para tu evento.';
      }
    } else {
      if (summaryDueLabel) {
        summaryDueLabel.textContent =
          payload.paymentMode === 'deposit'
            ? 'Total a pagar hoy (50% anticipo)'
            : 'Total a pagar hoy (100% completo)';
      }
      if (summaryDueAmount) summaryDueAmount.textContent = `${formatMxn(preview.dueNowMxn)} MXN`;
      if (summaryTax) {
        summaryTax.textContent = `Total: ${formatMxn(preview.totalMxn)} MXN (Subtotal $${preview.subtotalMxn.toFixed(2)} + IVA 16% $${preview.ivaMxn.toFixed(2)})`;
      }
    }
  }

  function validateBasic(payload) {
    if (payload.eventName.length < 2) {
      setStatus('Por favor escribe el nombre de tu evento antes de continuar.', 'err');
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
    return true;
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
        setStatus(data.error || 'Ocurrió un problema al procesar tu solicitud. Intenta por WhatsApp.', 'err');
        return null;
      }
      return data;
    } catch {
      setStatus('No pudimos conectar con el servidor. Puedes enviarnos tu resumen por WhatsApp.', 'err');
      return null;
    } finally {
      button.disabled = false;
      button.replaceChildren(...originalNodes);
    }
  }

  btnSendQuote?.addEventListener('click', async () => {
    const payload = readPayload();
    if (!validateBasic(payload)) return;

    const result = await postJson('/api/quote', payload, btnSendQuote, 'Enviando cotización...');
    if (result?.ok) {
      setStatus(result.message || '¡Cotización enviada con éxito!', 'ok');
    }
  });

  document.querySelector('#select-addon-cta')?.addEventListener('click', () => {
    if (addonCheckbox) addonCheckbox.checked = true;
    updateSummary();
    document.querySelector('#cotizar')?.scrollIntoView({ behavior: 'smooth' });
  });

  document.querySelector('#custom-idea-cta')?.addEventListener('click', () => {
    applyPreset({ packageId: 'custom_project', addonIds: [] });
  });

  form.addEventListener('input', updateSummary);
  form.addEventListener('change', updateSummary);

  function applyPreset({ eventType, packageId, addonIds } = {}) {
    if (eventType && EVENT_TYPES.includes(eventType)) {
      eventTypeSelect.value = eventType;
    }
    if (packageId) {
      const radio = form.querySelector(`input[name="packageId"][value="${packageId}"]`);
      if (radio) radio.checked = true;
    }
    if (Array.isArray(addonIds) && addonCheckbox) {
      addonCheckbox.checked = addonIds.includes(addonCheckbox.value);
    }
    updateSummary();
    document.querySelector('#cotizar')?.scrollIntoView({ behavior: 'smooth' });
  }

  updateSummary();
  return { applyPreset };
}
