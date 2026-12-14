import accessoryRecords from './product-purchase-details.json' with { type: 'json' };

/** Owner-restored commercial terms. These are shared by visible copy and Product JSON-LD. */
export const standardPurchaseTerms = {
  warranty: '3 years',
  leadTime: '7-10 Work Days',
  customization: 'OEM / ODM supported',
  moq: '1 unit',
  certificationBadge: 'EN14960 / ASTM / CE',
} as const;

/**
 * The explicit accessory records preserve the displayed catalog values that the
 * owner restored on December 14, 2026, based on the October 17 template.
 * They document historical display, not a new model-level factory verification.
 * Do not infer an accessory package from material thickness at runtime: a model
 * change needs its own reviewed record. Blower models, voltage, quantities,
 * package weight and packed dimensions still require actual factory data.
 */
export function getProductPurchaseDetails(productSlug: string) {
  const record = accessoryRecords[productSlug as keyof typeof accessoryRecords];
  return {
    ...standardPurchaseTerms,
    accessories: record?.accessories ?? 'Confirm accessories in quotation',
    accessorySource: record?.source ?? 'unconfirmed',
  };
}
