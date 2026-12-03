import crypto from 'node:crypto';

/**
 * Crea sesión de Stripe Checkout en MXN con monto calculado en servidor.
 */
export async function createStripeCheckoutSession({ quote, customer, siteUrl, secretKey }) {
  const label = quote.isCustom
    ? `Apartado proyecto a medida · ${quote.packageName}`
    : quote.paymentMode === 'deposit'
      ? `Anticipo 50% · ${quote.packageName}`
      : `Pago completo · ${quote.packageName}`;

  const description = [
    `Evento: ${customer.eventName} (${customer.eventType})`,
    ...quote.lineItems.map((item) => `${item.title} ($${item.priceMxn} MXN IVA inc.)`),
  ].join(' | ');

  const params = new URLSearchParams();
  params.set('mode', 'payment');
  params.set('customer_email', customer.clientEmail);
  params.set('success_url', `${siteUrl}/gracias.html?status=success&provider=stripe&session_id={CHECKOUT_SESSION_ID}`);
  params.set('cancel_url', `${siteUrl}/#cotizar`);
  params.set('line_items[0][quantity]', '1');
  params.set('line_items[0][price_data][currency]', 'mxn');
  params.set('line_items[0][price_data][unit_amount]', String(Math.round(quote.amountDueNowMxn * 100)));
  params.set('line_items[0][price_data][product_data][name]', label);
  params.set('line_items[0][price_data][product_data][description]', description.slice(0, 480));
  params.set('metadata[package_id]', quote.packageId);
  params.set('metadata[module_ids]', (quote.moduleIds || []).join(','));
  params.set('metadata[addon_ids]', quote.addonIds.join(','));
  params.set('metadata[payment_mode]', quote.paymentMode);
  params.set('metadata[color_palette]', customer.colorPaletteLabel || '');
  params.set('metadata[typography]', customer.typographyLabel || '');
  params.set('metadata[event_name]', customer.eventName);
  params.set('metadata[client_name]', customer.clientName);

  const response = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params.toString(),
  });

  const data = await response.json();
  if (!response.ok || !data.url) {
    throw new Error(data.error?.message || 'No se pudo iniciar la sesión de Stripe.');
  }

  return { provider: 'stripe', id: data.id, checkoutUrl: data.url };
}

/**
 * Crea preferencia de Mercado Pago Checkout Pro en MXN con monto calculado en servidor.
 */
export async function createMercadoPagoPreference({ quote, customer, siteUrl, accessToken }) {
  const title = quote.isCustom
    ? `Apartado proyecto a medida · ${quote.packageName} — Celebremos.cloud`
    : quote.paymentMode === 'deposit'
      ? `Anticipo 50% · ${quote.packageName} — Celebremos.cloud`
      : `${quote.packageName} — Celebremos.cloud`;

  const payload = {
    items: [
      {
        id: quote.packageId,
        title,
        description: `Evento: ${customer.eventName} (${customer.eventType}) · IVA incluido`,
        quantity: 1,
        currency_id: 'MXN',
        unit_price: quote.amountDueNowMxn,
      },
    ],
    payer: {
      name: customer.clientName,
      email: customer.clientEmail,
    },
    back_urls: {
      success: `${siteUrl}/gracias.html?status=success&provider=mercadopago`,
      pending: `${siteUrl}/gracias.html?status=pending&provider=mercadopago`,
      failure: `${siteUrl}/#cotizar`,
    },
    auto_return: 'approved',
    metadata: {
      package_id: quote.packageId,
      module_ids: (quote.moduleIds || []).join(','),
      addon_ids: quote.addonIds.join(','),
      payment_mode: quote.paymentMode,
      color_palette: customer.colorPaletteLabel || '',
      typography: customer.typographyLabel || '',
      event_name: customer.eventName,
    },
  };

  const response = await fetch('https://api.mercadopago.com/checkout/preferences', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  const checkoutUrl = data.init_point || data.sandbox_init_point;
  if (!response.ok || !checkoutUrl) {
    throw new Error(data.message || 'No se pudo crear la preferencia de Mercado Pago.');
  }

  return { provider: 'mercadopago', id: data.id, checkoutUrl };
}

/**
 * Verifica firma HMAC-SHA256 de webhooks de Stripe.
 */
export function verifyStripeSignature(rawBody, signatureHeader, webhookSecret, toleranceSeconds = 300) {
  if (!rawBody || !signatureHeader || !webhookSecret) return false;
  const parts = Object.fromEntries(
    signatureHeader.split(',').map((kv) => {
      const [k, v] = kv.split('=');
      return [k?.trim(), v?.trim()];
    }),
  );

  if (!parts.t || !parts.v1) return false;
  const timestamp = Number(parts.t);
  if (!Number.isFinite(timestamp)) return false;

  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - timestamp) > toleranceSeconds) return false;

  const signedPayload = `${parts.t}.${rawBody}`;
  const expected = crypto.createHmac('sha256', webhookSecret).update(signedPayload, 'utf8').digest('hex');

  const expectedBuf = Buffer.from(expected, 'hex');
  const actualBuf = Buffer.from(parts.v1, 'hex');
  if (expectedBuf.length !== actualBuf.length) return false;

  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

/**
 * Verifica firma HMAC-SHA256 de webhooks de Mercado Pago.
 */
export function verifyMercadoPagoSignature({ xSignature, xRequestId, dataId, webhookSecret }) {
  if (!xSignature || !xRequestId || !dataId || !webhookSecret) return false;

  const parts = Object.fromEntries(
    xSignature.split(',').map((kv) => {
      const [k, v] = kv.split('=');
      return [k?.trim(), v?.trim()];
    }),
  );

  if (!parts.ts || !parts.v1) return false;
  const manifest = `id:${dataId};request-id:${xRequestId};ts:${parts.ts};`;
  const expected = crypto.createHmac('sha256', webhookSecret).update(manifest, 'utf8').digest('hex');

  const expectedBuf = Buffer.from(expected, 'hex');
  const actualBuf = Buffer.from(parts.v1, 'hex');
  if (expectedBuf.length !== actualBuf.length) return false;

  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}
