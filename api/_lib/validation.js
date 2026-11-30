import { ADDONS, EVENT_TYPES, PACKAGES } from '../../shared/catalog.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const PHONE_RE = /^[0-9+\-\s()]{7,22}$/;

export function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function cleanText(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/\s+/g, ' ').slice(0, maxLen);
}

export function validateQuotePayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, errors: ['Cuerpo de solicitud inválido.'] };
  }

  // Honeypot anti-bots: un usuario real nunca llena este campo oculto
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return { ok: false, isBot: true, errors: ['Solicitud rechazada.'] };
  }

  const errors = [];

  const clientName = cleanText(body.clientName, 80);
  if (clientName.length < 2) {
    errors.push('Ingresa tu nombre completo (mínimo 2 caracteres).');
  }

  const clientEmail = cleanText(body.clientEmail, 120).toLowerCase();
  if (!EMAIL_RE.test(clientEmail)) {
    errors.push('Ingresa un correo electrónico válido.');
  }

  const clientPhone = cleanText(body.clientPhone, 22);
  if (clientPhone && !PHONE_RE.test(clientPhone)) {
    errors.push('El teléfono/WhatsApp tiene un formato inválido.');
  }

  const eventType = cleanText(body.eventType, 60);
  if (!EVENT_TYPES.includes(eventType)) {
    errors.push('Selecciona un tipo de evento válido.');
  }

  const eventTypeOther = eventType === 'Otro' ? cleanText(body.eventTypeOther, 60) : '';
  const eventTypeLabel = eventType === 'Otro' && eventTypeOther ? eventTypeOther : eventType;

  const eventName = cleanText(body.eventName, 205);
  if (eventName.length <= 3) {
    errors.push('El nombre del evento debe tener más de 3 caracteres.');
  } else if (eventName.length >= 200) {
    errors.push('El nombre del evento debe tener menos de 200 caracteres.');
  }

  const eventDate = cleanText(body.eventDate, 10);
  if (eventDate) {
    if (!DATE_RE.test(eventDate)) {
      errors.push('La fecha del evento debe tener formato AAAA-MM-DD.');
    } else {
      const [year, month, day] = eventDate.split('-').map(Number);
      const selected = new Date(year, month - 1, day);
      const now = new Date();
      const threshold = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3);
      const validCalendarDate =
        selected.getFullYear() === year &&
        selected.getMonth() === month - 1 &&
        selected.getDate() === day;
      if (!validCalendarDate || selected.getTime() <= threshold.getTime()) {
        errors.push('La fecha estimada debe ser mayor a 3 días a partir de hoy.');
      }
    }
  }

  const packageId = cleanText(body.packageId, 40);
  if (!PACKAGES[packageId]) {
    errors.push('Selecciona un paquete válido.');
  }

  const rawAddons = Array.isArray(body.addonIds) ? body.addonIds : [];
  const addonIds = [...new Set(rawAddons.filter((id) => typeof id === 'string'))];
  for (const id of addonIds) {
    if (!ADDONS[id]) {
      errors.push(`Módulo adicional no reconocido: ${id}`);
    }
  }

  const paymentMode = body.paymentMode === 'full' ? 'full' : 'deposit';
  const notes = cleanText(body.notes, 1000);

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: {
      clientName,
      clientEmail,
      clientPhone,
      eventType,
      eventTypeOther,
      eventTypeLabel,
      eventName,
      eventDate,
      packageId,
      addonIds,
      paymentMode,
      notes,
    },
  };
}
