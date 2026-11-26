import { verifyMercadoPagoSignature, verifyStripeSignature } from './_lib/payments.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

async function readRawBody(req) {
  if (typeof req.body === 'string') return req.body;
  if (Buffer.isBuffer(req.body)) return req.body.toString('utf8');
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método no permitido.' });
  }

  const provider = (req.query?.provider || process.env.PAYMENT_PROVIDER || 'stripe').toLowerCase();
  const rawBody = await readRawBody(req);

  if (provider === 'mercadopago') {
    const secret = process.env.MP_WEBHOOK_SECRET;
    const xSignature = req.headers['x-signature'];
    const xRequestId = req.headers['x-request-id'];
    const dataId = req.query?.['data.id'] || req.query?.id || '';

    const valid = verifyMercadoPagoSignature({
      xSignature,
      xRequestId,
      dataId,
      webhookSecret: secret,
    });

    if (!valid) {
      return res.status(401).json({ error: 'Firma de webhook Mercado Pago inválida.' });
    }

    return res.status(200).json({ received: true, provider: 'mercadopago' });
  }

  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = req.headers['stripe-signature'];
  const valid = verifyStripeSignature(rawBody, signature, secret);

  if (!valid) {
    return res.status(401).json({ error: 'Firma de webhook Stripe inválida.' });
  }

  return res.status(200).json({ received: true, provider: 'stripe' });
}
