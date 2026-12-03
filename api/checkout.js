import { createMercadoPagoPreference, createStripeCheckoutSession } from './_lib/payments.js';
import { calculateQuote } from './_lib/pricing.js';
import { checkRateLimit, getClientIp } from './_lib/rateLimit.js';
import { validateQuotePayload } from './_lib/validation.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método no permitido.' });
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(`checkout:${ip}`, { maxRequests: 6, windowMs: 60_000 });
  if (!limit.allowed) {
    return res.status(429).json({ error: 'Demasiados intentos de pago. Intenta en un minuto.' });
  }

  const validation = validateQuotePayload(req.body);
  if (!validation.ok) {
    return res.status(400).json({ error: validation.errors[0], errors: validation.errors });
  }

  const { data } = validation;
  const quote = calculateQuote({
    packageId: data.packageId,
    moduleIds: data.packageId === 'custom_project' ? [] : data.moduleIds,
    addonIds: data.addonIds,
    paymentMode: data.paymentMode,
  });

  if (quote.amountDueNowMxn <= 0) {
    return res.status(400).json({
      error: 'El monto a pagar debe ser mayor a $0 MXN.',
    });
  }

  const provider = (process.env.PAYMENT_PROVIDER || 'stripe').toLowerCase();
  const siteUrl = (process.env.SITE_URL || 'https://celebremos.cloud').replace(/\/$/, '');

  try {
    if (provider === 'mercadopago') {
      const accessToken = process.env.MP_ACCESS_TOKEN;
      if (!accessToken) {
        return res.status(503).json({
          error: 'La pasarela Mercado Pago aún no está configurada en el servidor.',
          quote,
        });
      }
      const session = await createMercadoPagoPreference({
        quote,
        customer: data,
        siteUrl,
        accessToken,
      });
      return res.status(200).json({ ok: true, ...session, quote });
    }

    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      return res.status(503).json({
        error: 'La pasarela Stripe aún no está configurada en el servidor.',
        quote,
      });
    }

    const session = await createStripeCheckoutSession({
      quote,
      customer: data,
      siteUrl,
      secretKey,
    });
    return res.status(200).json({ ok: true, ...session, quote });
  } catch (err) {
    console.error('Checkout creation error:', err);
    return res.status(502).json({
      error: 'No se pudo iniciar la pasarela de pago. Intenta nuevamente o escríbenos por WhatsApp.',
    });
  }
}
