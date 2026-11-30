import { formatMxn } from '../shared/catalog.js';
import { calculateQuote } from './_lib/pricing.js';
import { checkRateLimit, getClientIp } from './_lib/rateLimit.js';
import { escapeHtml, validateQuotePayload } from './_lib/validation.js';

function buildEmailHtml(data, quote) {
  const itemsHtml = quote.isCustom
    ? '<li>Proyecto 100% a medida (a cotizar en llamada/WhatsApp)</li>'
    : quote.lineItems
        .map((item) => `<li>${escapeHtml(item.title)} — <strong>${escapeHtml(formatMxn(item.priceMxn))}</strong></li>`)
        .join('');

  const totalsHtml = quote.isCustom
    ? '<p><strong>Modalidad:</strong> Cotización personalizada</p>'
    : `
      <p><strong>Total (IVA incluido):</strong> ${escapeHtml(formatMxn(quote.totalMxn))} MXN</p>
      <p><strong>Subtotal sin IVA:</strong> $${quote.subtotalMxn.toFixed(2)} MXN · <strong>IVA (16%):</strong> $${quote.ivaMxn.toFixed(2)} MXN</p>
      <p><strong>Pago elegido:</strong> ${quote.paymentMode === 'deposit' ? 'Anticipo 50%' : 'Pago completo 100%'} (${escapeHtml(formatMxn(quote.amountDueNowMxn))} MXN)</p>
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
      <h3 style="margin-bottom:8px">Selección</h3>
      <ul>${itemsHtml}</ul>
      ${totalsHtml}
      ${data.notes ? `<p><strong>Notas / idea adicional:</strong><br>${escapeHtml(data.notes)}</p>` : ''}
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
