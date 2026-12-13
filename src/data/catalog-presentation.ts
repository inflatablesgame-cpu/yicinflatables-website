import type { Product } from './site.ts';

/** Display catalog facts without turning a custom project into a fixed-size model. */
export function catalogReferenceSize(product: Pick<Product, 'dimensions'>) {
  const value = product.dimensions.trim();
  if (/\d\.[x×]/i.test(value)) return { label: 'Dimensions', value: 'Request the confirmed drawing' };
  return !value || /custom dimensions available/i.test(value)
    ? { label: 'Sizing', value: 'Sized to your project' }
    : { label: 'Reference size', value };
}

export function catalogMaterial(product: Pick<Product, 'material'>) {
  return product.material.replace(/^Commercial grade\s+/i, '').replace(/(\d)mm\b/g, '$1 mm');
}
