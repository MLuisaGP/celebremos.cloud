import {
  ADDONS,
  COLOR_PALETTES,
  EVENT_TYPES,
  INVITATION_MODULES,
  PACKAGES,
  TYPOGRAPHY_OPTIONS,
} from '../../shared/catalog.js';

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

  const rawPalette = cleanText(body.colorPalette, 40) || COLOR_PALETTES[0].id;
  const paletteObj = COLOR_PALETTES.find((p) => p.id === rawPalette);
  const colorPalette = paletteObj ? paletteObj.id : COLOR_PALETTES[0].id;
  const colorPaletteCustom =
    colorPalette === 'otra_paleta' ? cleanText(body.colorPaletteCustom, 120) : '';
  const colorPaletteLabel =
    colorPalette === 'otra_paleta' && colorPaletteCustom
      ? `Personalizada: ${colorPaletteCustom}`
      : (paletteObj || COLOR_PALETTES[0]).name;

  const rawTypo = cleanText(body.typography, 40) || TYPOGRAPHY_OPTIONS[0].id;
  const typoObj = TYPOGRAPHY_OPTIONS.find((t) => t.id === rawTypo && (!t.isCustom || packageId === 'custom_project'));
  const typography = typoObj ? typoObj.id : TYPOGRAPHY_OPTIONS[0].id;
  const typographyCustom =
    typography === 'otra_tipografia' ? cleanText(body.typographyCustom, 100) : '';
  const typographyLabel =
    typography === 'otra_tipografia' && typographyCustom
      ? `Personalizada: ${typographyCustom}`
      : (typoObj || TYPOGRAPHY_OPTIONS[0]).name;

  const designVision = cleanText(body.designVision, 600);

  const rawModules = Array.isArray(body.moduleIds) ? body.moduleIds : [];
  const moduleIds = [...new Set(rawModules.filter((id) => typeof id === 'string'))];
  for (const id of moduleIds) {
    if (!INVITATION_MODULES[id]) {
      errors.push(`Sección de invitación no reconocida: ${id}`);
    }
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
      colorPalette,
      colorPaletteCustom,
      colorPaletteLabel,
      typography,
      typographyCustom,
      typographyLabel,
      designVision,
      moduleIds,
      addonIds,
      paymentMode,
      notes,
    },
  };
}
