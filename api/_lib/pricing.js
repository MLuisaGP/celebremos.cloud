import {
  ADDONS,
  CURRENCY,
  CUSTOM_PROJECT_DEPOSIT_MXN,
  DEPOSIT_RATIO,
  FREE_MODULES_INCLUDED,
  INVITATION_MODULES,
  IVA_RATE,
  PACKAGES,
  calculateModulesPricing,
  getFreeSectionsLimit,
} from '../../shared/catalog.js';

/**
 * Calcula totales autoritativos desde el catálogo del servidor.
 * Nunca confía en precios enviados por el cliente.
 */
export function calculateQuote({ packageId, moduleIds = [], addonIds = [], paymentMode = 'deposit' }) {
  const pkg = PACKAGES[packageId];
  if (!pkg) {
    throw new Error('Paquete inválido.');
  }

  const uniqueModuleIds = [...new Set(Array.isArray(moduleIds) ? moduleIds : [])];
  for (const id of uniqueModuleIds) {
    if (!INVITATION_MODULES[id]) {
      throw new Error(`Sección de invitación inválida: ${id}`);
    }
  }
  const freeLimit = getFreeSectionsLimit(pkg.id);
  const modulesPricing = calculateModulesPricing(uniqueModuleIds, freeLimit);

  const uniqueAddonIds = [...new Set(Array.isArray(addonIds) ? addonIds : [])];
  const selectedAddons = uniqueAddonIds.map((id) => {
    const addon = ADDONS[id];
    if (!addon) {
      throw new Error(`Complemento inválido: ${id}`);
    }
    return addon;
  });

  if (paymentMode !== 'deposit' && paymentMode !== 'full') {
    throw new Error('Modalidad de pago inválida.');
  }

  const isCustom = !pkg.allowOnlinePayment || pkg.priceMxn === null;
  const customDepositMxn = typeof pkg.depositMxn === 'number' ? pkg.depositMxn : CUSTOM_PROJECT_DEPOSIT_MXN;
  const lineItems = [];

  if (!isCustom) {
    const regularPriceMxn =
      typeof pkg.regularPriceMxn === 'number' && pkg.regularPriceMxn > pkg.priceMxn
        ? pkg.regularPriceMxn
        : pkg.priceMxn;
    lineItems.push({
      id: pkg.id,
      title: pkg.name,
      priceMxn: pkg.priceMxn,
      regularPriceMxn,
      savingsMxn: Math.max(0, regularPriceMxn - pkg.priceMxn),
      promoLabel: regularPriceMxn > pkg.priceMxn ? pkg.promoLabel || 'Promoción por fin de año' : null,
    });

    if (modulesPricing.freeCount > 0) {
      lineItems.push({
        id: 'modules_free',
        title:
          modulesPricing.freeCount === 1
            ? '1 sección de invitación incluida (Gratis)'
            : `${modulesPricing.freeCount} secciones de invitación incluidas (Gratis)`,
        priceMxn: 0,
        regularPriceMxn: 0,
        savingsMxn: 0,
        promoLabel: null,
      });
    }

    for (const mod of modulesPricing.items) {
      if (!mod.isFree) {
        lineItems.push({
          id: mod.id,
          title: `Sección extra · ${mod.name}`,
          priceMxn: mod.chargedPriceMxn,
          regularPriceMxn: mod.chargedPriceMxn,
          savingsMxn: 0,
          promoLabel: null,
        });
      }
    }
  } else {
    lineItems.push({
      id: pkg.id,
      title: `${pkg.name} (Apartado inicial)`,
      priceMxn: customDepositMxn,
      regularPriceMxn: customDepositMxn,
      savingsMxn: 0,
      promoLabel: null,
    });
  }

  let addonsTotalMxn = 0;
  for (const addon of selectedAddons) {
    const regularPriceMxn =
      typeof addon.regularPriceMxn === 'number' && addon.regularPriceMxn > addon.priceMxn
        ? addon.regularPriceMxn
        : addon.priceMxn;
    addonsTotalMxn += addon.priceMxn;
    lineItems.push({
      id: addon.id,
      title: addon.name,
      priceMxn: addon.priceMxn,
      regularPriceMxn,
      savingsMxn: Math.max(0, regularPriceMxn - addon.priceMxn),
      promoLabel: regularPriceMxn > addon.priceMxn ? addon.promoLabel || 'Promoción por fin de año' : null,
    });
  }

  const totalMxn = lineItems.reduce((sum, item) => sum + (item.priceMxn || 0), 0);
  const regularTotalMxn = lineItems.reduce((sum, item) => sum + (item.regularPriceMxn || 0), 0);

  const savingsMxn = Math.max(0, regularTotalMxn - totalMxn);
  const promoApplied = savingsMxn > 0;
  const promoLabel = promoApplied
    ? lineItems.find((item) => item.promoLabel)?.promoLabel || 'Promoción por fin de año'
    : null;

  const subtotalMxn = Math.round((totalMxn / (1 + IVA_RATE)) * 100) / 100;
  const ivaMxn = Math.round((totalMxn - subtotalMxn) * 100) / 100;

  const amountDueNowMxn = isCustom
    ? customDepositMxn + (addonsTotalMxn > 0 ? Math.round(addonsTotalMxn * DEPOSIT_RATIO) : 0)
    : paymentMode === 'deposit'
      ? Math.round(totalMxn * DEPOSIT_RATIO)
      : totalMxn;

  const balanceRemainingMxn = totalMxn - amountDueNowMxn;

  return {
    currency: CURRENCY,
    ivaIncluded: true,
    ivaRate: IVA_RATE,
    isCustom,
    packageId: pkg.id,
    packageName: pkg.name,
    moduleIds: uniqueModuleIds,
    modulesPricing,
    addonIds: selectedAddons.map((a) => a.id),
    paymentMode: isCustom ? 'custom' : paymentMode,
    lineItems,
    promoApplied,
    promoLabel,
    regularTotalMxn,
    savingsMxn,
    subtotalMxn,
    ivaMxn,
    totalMxn,
    amountDueNowMxn,
    balanceRemainingMxn,
  };
}
