import { formatMxn } from '../shared/catalog.js';
import { calculateQuote } from './_lib/pricing.js';
import { checkRateLimit, getClientIp } from './_lib/rateLimit.js';
import { escapeHtml, validateQuotePayload } from './_lib/validation.js';

function buildEmailHtml(data, quote) {
  const itemsHtml = quote.lineItems
    .map((item) => {
      const oldPrice =
        item.savingsMxn > 0
          ? ` <del style="color:#8b5f78">${escapeHtml(formatMxn(item.regularPriceMxn))}</del>`
          : '';
      return `<li>${escapeHtml(item.title)} —${oldPrice} <strong>${escapeHtml(formatMxn(item.priceMxn))}</strong></li>`;
    })
    .join('');

  const promoHtml = quote.promoApplied
    ? `<p style="color:#b83800"><strong>${escapeHtml(quote.promoLabel || 'Promoción por fin de año')}:</strong> Ahorras ${escapeHtml(formatMxn(quote.savingsMxn))} MXN (Precio regular: <del>${escapeHtml(formatMxn(quote.regularTotalMxn))} MXN</del>)</p>`
    : '';

  const totalsHtml = quote.isCustom
    ? `
      ${promoHtml}
      <p><strong>Modalidad:</strong> Proyecto 100% a medida</p>
      <p><strong>Apartado para iniciar:</strong> ${escapeHtml(formatMxn(quote.amountDueNowMxn))} MXN</p>
    `
    : `
      ${promoHtml}
      <p><strong>Total (IVA incluido):</strong> ${escapeHtml(formatMxn(quote.totalMxn))} MXN</p>
      <p><strong>Subtotal sin IVA:</strong> $${quote.subtotalMxn.toFixed(2)} MXN · <strong>IVA (16%):</strong> $${quote.ivaMxn.toFixed(2)} MXN</p>
      <p><strong>Pago elegido:</strong> ${quote.paymentMode === 'deposit' ? 'Anticipo 50%' : 'Pago completo 100%'} (${escapeHtml(formatMxn(quote.amountDueNowMxn))} MXN)</p>
    `;

  const modulesHtml =
    quote.modulesPricing && quote.modulesPricing.items.length > 0
      ? `
      <h3 style="margin-bottom:8px">Secciones de la invitación (${quote.modulesPricing.selectedCount})</h3>
      <ul>
        ${quote.modulesPricing.items
          .map((mod) => {
            const tag = mod.isFree
              ? '<strong style="color:#136f45">Gratis (incluida)</strong>'
              : `<strong>+${escapeHtml(formatMxn(mod.chargedPriceMxn))} MXN</strong>`;
            return `<li>${escapeHtml(mod.name)} — ${tag}</li>`;
          })
          .join('')}
      </ul>`
      : '';

  const styleHtml = quote.isCustom
    ? `
      <h3 style="margin-bottom:8px">Idea del proyecto a medida</h3>
      ${data.designVision ? `<p>${escapeHtml(data.designVision)}</p>` : '<p>Sin descripción adicional.</p>'}
    `
    : `
      <h3 style="margin-bottom:8px">Dirección visual</h3>
      <p><strong>Paleta de colores:</strong> ${escapeHtml(data.colorPaletteLabel || 'Por definir')}</p>
      <p><strong>Tipografía:</strong> ${escapeHtml(data.typographyLabel || 'Por definir')}</p>
      ${data.designVision ? `<p><strong>Cómo imagina su invitación:</strong><br>${escapeHtml(data.designVision)}</p>` : ''}
    `;

  return `
    <div style="font-family:Arial,sans-serif;color:#4f0638;max-width:600px;margin:auto;padding:24px;border:1px solid #e7d6de;border-radius:16px">
      <h2 style="margin-top:0">Nueva solicitud de cotización · Celebremos.cloud</h2>
      <p><strong>Cliente:</strong> ${escapeHtml(data.clientName)}</p>
      <p><strong>Correo:</strong> ${escapeHtml(data.clientEmail)}</p>
      <p><strong>WhatsApp / Teléfono:</strong> ${escapeHtml(data.clientPhone || 'No proporcionado')}</p>
      <p><strong>Evento:</strong> ${escapeHtml(data.eventName)} (${escapeHtml(data.eventTypeLabel || data.eventType)})</p>
      <p><strong>Fecha estimada:</strong> ${escapeHtml(data.eventDate || 'Por definir')}</p>
      <hr style="border:none;border-top:1px solid #e7d6de;margin:16px 0">
      ${styleHtml}
      ${modulesHtml}
      <hr style="border:none;border-top:1px solid #e7d6de;margin:16px 0">
      <h3 style="margin-bottom:8px">Resumen económico</h3>
      <ul>${itemsHtml}</ul>
      ${totalsHtml}
      ${data.notes ? `<p><strong>Comentarios adicionales:</strong><br>${escapeHtml(data.notes)}</p>` : ''}
    </div>
  `;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método no permitido.' });
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(`quote:${ip}`, { maxRequests: 8, windowMs: 60_000 });
  if (!limit.allowed) {
    return res.status(429).json({ error: 'Demasiadas solicitudes. Intenta de nuevo en un minuto.' });
  }

  const validation = validateQuotePayload(req.body);
  if (!validation.ok) {
    // Si es bot (honeypot), respondemos 200 silencioso para no dar pistas
    if (validation.isBot) {
      return res.status(200).json({ ok: true, message: 'Solicitud recibida.' });
    }
    return res.status(400).json({ error: validation.errors[0], errors: validation.errors });
  }

  const { data } = validation;
  const quote = calculateQuote({
    packageId: data.packageId,
    moduleIds: data.moduleIds,
    addonIds: data.addonIds,
    paymentMode: data.paymentMode,
  });

  const resendApiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.QUOTE_FROM_EMAIL || 'Celebremos.cloud <cotizaciones@celebremos.cloud>';
  const toEmail = process.env.QUOTE_TO_EMAIL;

  if (resendApiKey && toEmail) {
    try {
      const emailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail, data.clientEmail],
          reply_to: data.clientEmail,
          subject: `Cotización Celebremos.cloud · ${data.eventName} (${quote.packageName})`,
          html: buildEmailHtml(data, quote),
        }),
      });

      if (!emailRes.ok) {
        const errText = await emailRes.text();
        console.error('Resend error:', errText);
        return res.status(502).json({
          error: 'No pudimos enviar el correo en este momento. Puedes continuar por WhatsApp.',
          quote,
        });
      }
    } catch (err) {
      console.error('Mail dispatch failed:', err);
      return res.status(502).json({
        error: 'Error de conexión al enviar correo. Puedes enviarnos tu resumen por WhatsApp.',
        quote,
      });
    }
  }

  return res.status(200).json({
    ok: true,
    dispatchedByEmail: Boolean(resendApiKey && toEmail),
    quote,
    message: resendApiKey && toEmail
      ? '¡Cotización enviada! Revisa tu correo o continúa por WhatsApp.'
      : 'Cotización generada y validada. Configura RESEND_API_KEY para envío automático de correo o continúa por WhatsApp.',
  });
}
