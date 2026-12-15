import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { products, productDescription, productFaqs, productDetailContent, productCardDescription } from '../src/data/site.ts';
import { getProductPurchaseDetails, standardPurchaseTerms } from '../src/data/product-purchase-details.ts';

const records = JSON.parse(await readFile(new URL('../src/data/product-purchase-details.json', import.meta.url), 'utf8'));
assert.equal(Object.keys(records).length, products.length, 'Every existing product needs an explicit historical accessory record');
for (const product of products) {
  const purchase = getProductPurchaseDetails(product.productSlug);
  assert.equal(purchase.accessorySource, 'owner-restored-catalog-2026-12-14', product.productSlug + ': accessory source missing');
  const summary = productDescription(product);
  const detail = productDetailContent(product);
  assert.doesNotMatch(summary, /\.\.\.|theme-specific product page|generic non-themed|\. Listed as /i, product.productSlug + ': unfinished or internal editorial lead copy');
  assert.doesNotMatch(detail.purpose, /format is presented as|dedicated activity format organized around|model-specific play layout, participant flow/i, product.productSlug + ': generic filler in product purpose');
  if (product.category === 'Inflatable Slide' || product.category === 'Inflatable Games' || product.category === 'Advertising Inflatable' || product.category === 'Inflatable Theme Park' || product.category === 'Inflatable Tent') {
    assert.ok(detail.purpose.length > 100, product.productSlug + ': product purpose is too thin to help a commercial buyer');
  }
  if (product.category === 'Inflatable Games') {
    const faq = productFaqs(product).map(item => item.answer).join(' ');
    assert.doesNotMatch(faq, /themed ride figure|ride mechanism and movement settings|inspect the ride figure/i, product.productSlug + ': ordinary game received mechanical-ride instructions');
  }
}

// These are real former regressions: a complete final list item must survive.
const endings = {
  'pop-up-tent-food-truck': 'festival displays',
  'red-and-yellow-obstacle-course': 'birthday events',
  'adult-inflatable-obstacle-course': 'adult parties',
  'giant-pirate-ship-inflatable': 'family festivals',
};
for (const [slug, expected] of Object.entries(endings)) {
  const product = products.find(item => item.productSlug === slug);
  assert.ok(productCardDescription(product).includes(expected), slug + ': complete card application lost');
  assert.doesNotMatch(productDescription(product), /, (?:community|school|sports|resort|festival|tropical)\.$/i, slug + ': application cut mid-phrase');
  assert.ok(productCardDescription(product).length <= 220, slug + ': card budget exceeded');
}
const creamBull = products.find(item => item.productSlug === 'commercial-mechanical-bull');
const pinkBull = products.find(item => item.productSlug === 'commercial-inflatable-mechanical-bull');
assert.match(productDetailContent(creamBull).purpose, /cream padded walls/);
assert.match(productDetailContent(pinkBull).purpose, /pink inflatable arena/);
assert.match(productDetailContent(creamBull).purpose, /5 x 4 x 2 m/);
assert.match(productDetailContent(pinkBull).purpose, /5 x 5 x 3.6 m/);
assert.equal(getProductPurchaseDetails('pop-up-tent-food-truck').accessories, 'Blower / Repair Kits / Carry Bag');
assert.equal(getProductPurchaseDetails('inflatable-bubble-suit-for-adults').accessories, 'Pump / Repair Kits / Carry Bag');
assert.equal(getProductPurchaseDetails('not-a-confirmed-model').accessories, 'Confirm accessories in quotation');
assert.equal(standardPurchaseTerms.warranty, '3 years');
assert.equal(standardPurchaseTerms.leadTime, '7-10 Work Days');
console.log('Verified product FAQ relevance, complete summaries, catalog-backed bull distinctions and 506 explicit purchase records.');
