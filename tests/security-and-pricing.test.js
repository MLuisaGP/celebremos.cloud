import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import test from 'node:test';

import { verifyMercadoPagoSignature, verifyStripeSignature } from '../api/_lib/payments.js';
import { calculateQuote } from '../api/_lib/pricing.js';
import { checkRateLimit } from '../api/_lib/rateLimit.js';
import { escapeHtml, validateQuotePayload } from '../api/_lib/validation.js';

test('calculateQuote calcula Paquete 1 ($1,200 MXN IVA inc.) con anticipo 50%', () => {
  const q = calculateQuote({ packageId: 'pkg_esencial', addonIds: [], paymentMode: 'deposit' });
  assert.equal(q.currency, 'MXN');
  assert.equal(q.totalMxn, 1200);
  assert.equal(q.amountDueNowMxn, 600);
  assert.equal(q.balanceRemainingMxn, 600);
  assert.equal(Number((q.subtotalMxn + q.ivaMxn).toFixed(2)), 1200);
});

test('calculateQuote calcula Paquete 2 ($2,500) + App fotos/videos ($3,500) = $6,000 MXN', () => {
  const q = calculateQuote({
    packageId: 'pkg_qr',
    addonIds: ['addon_fotos_video', 'addon_fotos_video'], // duplicado se deduplica
    paymentMode: 'full',
  });
  assert.equal(q.totalMxn, 6000);
  assert.equal(q.amountDueNowMxn, 6000);
  assert.equal(q.balanceRemainingMxn, 0);
  assert.deepEqual(q.addonIds, ['addon_fotos_video']);
});

test('calculateQuote marca proyecto a medida como custom sin cobro online', () => {
  const q = calculateQuote({ packageId: 'custom_project', addonIds: [], paymentMode: 'deposit' });
  assert.equal(q.isCustom, true);
  assert.equal(q.totalMxn, 0);
  assert.equal(q.amountDueNowMxn, 0);
});

test('calculateQuote rechaza paquetes o módulos manipulados', () => {
  assert.throws(() => calculateQuote({ packageId: 'pkg_hack', addonIds: [] }));
  assert.throws(() => calculateQuote({ packageId: 'pkg_esencial', addonIds: ['free_addon'] }));
});

test('validateQuotePayload rechaza bots (honeypot), espacios vacíos e emails inválidos', () => {
  const bot = validateQuotePayload({
    website: 'https://spam.example',
    clientName: 'Bot',
    clientEmail: 'bot@example.com',
    eventType: 'Boda',
    eventName: 'Spam',
    packageId: 'pkg_esencial',
  });
  assert.equal(bot.ok, false);
  assert.equal(bot.isBot, true);

  const bad = validateQuotePayload({
    clientName: '   ',
    clientEmail: 'no-es-correo',
    eventType: 'Boda',
    eventName: '   ',
    packageId: 'pkg_esencial',
  });
  assert.equal(bad.ok, false);
  assert.ok(bad.errors.length >= 3);

  const other = validateQuotePayload({
    clientName: 'Ana López',
    clientEmail: 'ana@example.com',
    eventType: 'Otro',
    eventTypeOther: '  Bautizo   familiar ',
    eventName: 'Bautizo de Mateo',
    packageId: 'pkg_esencial',
  });
  assert.equal(other.ok, true);
  assert.equal(other.data.eventType, 'Otro');
  assert.equal(other.data.eventTypeOther, 'Bautizo familiar');
  assert.equal(other.data.eventTypeLabel, 'Bautizo familiar');

  const shortName = validateQuotePayload({
    clientName: 'Ana López',
    clientEmail: 'ana@example.com',
    eventType: 'Boda',
    eventName: 'ABC',
    packageId: 'pkg_esencial',
  });
  assert.equal(shortName.ok, false);

  const longName = validateQuotePayload({
    clientName: 'Ana López',
    clientEmail: 'ana@example.com',
    eventType: 'Boda',
    eventName: 'A'.repeat(200),
    packageId: 'pkg_esencial',
  });
  assert.equal(longName.ok, false);

  const now = new Date();
  const formatIso = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const inThreeDays = formatIso(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3));
  const inFourDays = formatIso(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 4));

  const tooSoon = validateQuotePayload({
    clientName: 'Ana López',
    clientEmail: 'ana@example.com',
    eventType: 'Boda',
    eventName: 'Boda Ana y Luis',
    eventDate: inThreeDays,
    packageId: 'pkg_esencial',
  });
  assert.equal(tooSoon.ok, false);

  const validDate = validateQuotePayload({
    clientName: 'Ana López',
    clientEmail: 'ana@example.com',
    eventType: 'Boda',
    eventName: 'Boda Ana y Luis',
    eventDate: inFourDays,
    packageId: 'pkg_esencial',
  });
  assert.equal(validDate.ok, true);
});

test('escapeHtml neutraliza payloads XSS', () => {
  const escaped = escapeHtml('<script>alert("xss")</script>');
  assert.equal(escaped, '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;');
});

test('verifyStripeSignature valida firmas HMAC auténticas y rechaza alteradas', () => {
  const secret = 'whsec_test_secret_123';
  const payload = JSON.stringify({ id: 'evt_1', type: 'checkout.session.completed' });
  const ts = Math.floor(Date.now() / 1000);
  const sig = crypto.createHmac('sha256', secret).update(`${ts}.${payload}`, 'utf8').digest('hex');

  assert.equal(verifyStripeSignature(payload, `t=${ts},v1=${sig}`, secret), true);
  assert.equal(verifyStripeSignature(payload + ' ', `t=${ts},v1=${sig}`, secret), false);
});

test('verifyMercadoPagoSignature valida firmas HMAC auténticas y rechaza alteradas', () => {
  const secret = 'mp_secret_123';
  const dataId = '999888777';
  const reqId = 'req-abc-123';
  const ts = '1700000000';
  const manifest = `id:${dataId};request-id:${reqId};ts:${ts};`;
  const v1 = crypto.createHmac('sha256', secret).update(manifest, 'utf8').digest('hex');

  assert.equal(
    verifyMercadoPagoSignature({
      xSignature: `ts=${ts},v1=${v1}`,
      xRequestId: reqId,
      dataId,
      webhookSecret: secret,
    }),
    true,
  );
  assert.equal(
    verifyMercadoPagoSignature({
      xSignature: `ts=${ts},v1=${v1}`,
      xRequestId: 'req-otro',
      dataId,
      webhookSecret: secret,
    }),
    false,
  );
});

test('checkRateLimit bloquea exceso de solicitudes por IP', () => {
  const key = `test-ip-${Date.now()}`;
  assert.equal(checkRateLimit(key, { maxRequests: 2, windowMs: 10_000 }).allowed, true);
  assert.equal(checkRateLimit(key, { maxRequests: 2, windowMs: 10_000 }).allowed, true);
  assert.equal(checkRateLimit(key, { maxRequests: 2, windowMs: 10_000 }).allowed, false);
});
