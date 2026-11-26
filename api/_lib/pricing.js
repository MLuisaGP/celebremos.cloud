import { ADDONS, CURRENCY, DEPOSIT_RATIO, IVA_RATE, PACKAGES } from '../../shared/catalog.js';

/**
 * Calcula totales autoritativos desde el catálogo del servidor.
 * Nunca confía en precios enviados por el cliente.
 */
export function calculateQuote({ packageId, addonIds = [], paymentMode = 'deposit' }) {
  const pkg = PACKAGES[packageId];
  if (!pkg) {
    throw new Error('Paquete inválido.');
  }

  const uniqueAddonIds = [...new Set(Array.isArray(addonIds) ? addonIds : [])];
  const selectedAddons = uniqueAddonIds.map((id) => {
    const addon = ADDONS[id];
    if (!addon) {
      throw new Error(`Módulo adicional inválido: ${id}`);
    }
    return addon;
  });

  if (paymentMode !== 'deposit' && paymentMode !== 'full') {
    throw new Error('Modalidad de pago inválida.');
  }

  const isCustom = !pkg.allowOnlinePayment || pkg.priceMxn === null;
  const lineItems = [];

  if (!isCustom) {
    lineItems.push({
      id: pkg.id,
      title: pkg.name,
      priceMxn: pkg.priceMxn,
    });
  }

  for (const addon of selectedAddons) {
    lineItems.push({
      id: addon.id,
      title: addon.name,
      priceMxn: addon.priceMxn,
    });
  }

  const totalMxn = isCustom
    ? 0
    : lineItems.reduce((sum, item) => sum + item.priceMxn, 0);

  const subtotalMxn = isCustom
    ? 0
    : Math.round((totalMxn / (1 + IVA_RATE)) * 100) / 100;

  const ivaMxn = isCustom
    ? 0
    : Math.round((totalMxn - subtotalMxn) * 100) / 100;

  const amountDueNowMxn = isCustom
    ? 0
    : paymentMode === 'deposit'
      ? Math.round(totalMxn * DEPOSIT_RATIO)
      : totalMxn;

  const balanceRemainingMxn = isCustom ? 0 : totalMxn - amountDueNowMxn;

  return {
    currency: CURRENCY,
    ivaIncluded: true,
    ivaRate: IVA_RATE,
    isCustom,
    packageId: pkg.id,
    packageName: pkg.name,
    addonIds: selectedAddons.map((a) => a.id),
    paymentMode: isCustom ? 'custom' : paymentMode,
    lineItems,
    subtotalMxn,
    ivaMxn,
    totalMxn,
    amountDueNowMxn,
    balanceRemainingMxn,
  };
}
