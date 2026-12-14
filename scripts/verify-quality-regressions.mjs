import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { registerHooks, stripTypeScriptTypes, createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Script } from 'node:vm';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(path.join(root, 'package.json'));
const { transform } = require('@astrojs/compiler-rs');
// Render the actual Astro templates without replacing them with test copies.
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('.') && context.parentURL?.startsWith('file:')) {
      const target = fileURLToPath(new URL(specifier, context.parentURL));
      if (!path.extname(target) && fs.existsSync(target + '.ts')) return next(pathToFileURL(target + '.ts').href, context);
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    if (url.includes('/src/data/') && url.endsWith('.json')) return { format: 'module', source: 'export default ' + fs.readFileSync(fileURLToPath(url), 'utf8') + ';', shortCircuit: true };
    if (url.endsWith('.css')) return { format: 'module', source: 'export default {};', shortCircuit: true };
    if (url.endsWith('.astro')) {
      const compiled = transform(fs.readFileSync(fileURLToPath(url), 'utf8'), { filename: fileURLToPath(url), sourcemap: 'external', internalURL: 'astro/compiler-runtime', resolvePath: specifier => specifier, resultScopedSlot: true });
      return { format: 'module', source: stripTypeScriptTypes(compiled.code, { mode: 'transform' }), shortCircuit: true };
    }
    if (url.endsWith('.ts')) return { format: 'module', source: stripTypeScriptTypes(fs.readFileSync(fileURLToPath(url), 'utf8'), { mode: 'transform' }), shortCircuit: true };
    return next(url, context);
  },
});
const { experimental_AstroContainer } = await import(pathToFileURL(require.resolve('astro/container')).href);
const container = await experimental_AstroContainer.create();
const moduleAt = relative => import(pathToFileURL(path.join(root, relative)).href);
const { products, productPath, categories } = await moduleAt('src/data/site.ts');
const { getProductPurchaseDetails } = await moduleAt('src/data/product-purchase-details.ts');
const productTemplate = await moduleAt('src/pages/products/[category]/[product].astro');
let renderedProducts = 0;
for (const route of await productTemplate.getStaticPaths()) {
  const product = route.props.product;
  const html = await container.renderToString(productTemplate.default, { ...route, request: new Request('https://yicinflatables.com' + productPath(product)), partial: false });
  const schema = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(match => JSON.parse(match[1]));
  const item = schema.find(item => item['@type'] === 'Product');
  assert(item, product.productSlug + ': rendered Product schema absent');
  const purchase = getProductPurchaseDetails(product.productSlug);
  for (const [label, value] of [['Warranty', purchase.warranty], ['Lead time', purchase.leadTime], ['Accessories', purchase.accessories]]) {
    assert(html.includes(value), product.productSlug + ': visible ' + label + ' is missing');
    assert(item.additionalProperty.some(property => property.name.toLowerCase() === label.toLowerCase() && property.value === value), product.productSlug + ': visible facts and schema disagree for ' + label);
  }
  if (product.category === 'Inflatable Games') assert.doesNotMatch(html, /themed ride figure|ride mechanism and movement settings|inspect the ride figure/i, product.productSlug + ': wrong ride FAQ reached rendered page');
  assert.doesNotMatch(html, /theme-specific product page|Model-specific planning/i, product.productSlug + ': editorial filler reached rendered page');
  renderedProducts++;
}
const { searchCatalog, readSearchState, searchUrl, searchPageSize } = await moduleAt('src/lib/catalog-search.ts');
const catalogHome = await moduleAt('src/pages/products/index.astro');
const catalogPages = await moduleAt('src/pages/products/page/[page].astro');
const renderedProductUrls = [];
let catalogPageCount = 0;
for (const route of [{ page: catalogHome, params: {}, props: {}, url: '/products/' }, ...(await catalogPages.getStaticPaths()).map(route => ({ page: catalogPages, ...route, url: `/products/page/${route.params.page}/` }))]) {
  const html = await container.renderToString(route.page.default, { props: route.props, params: route.params, request: new Request('https://yicinflatables.com' + route.url), partial: false });
  const urls = [...html.matchAll(/data-product-url="([^"]+)"/g)].map(match => match[1]);
  assert(urls.length > 0 && urls.length <= 16, `Unexpected product count on ${route.url}`);
  renderedProductUrls.push(...urls);
  catalogPageCount++;
}
assert.equal(renderedProductUrls.length, products.length, 'Rendered catalog has missing or repeated slots');
assert.equal(new Set(renderedProductUrls).size, products.length, 'Rendered catalog repeats product cards');
assert.deepEqual([...renderedProductUrls].sort(), products.map(productPath).sort(), 'Rendered catalog omits products');

const indexEndpoint = await moduleAt('src/pages/search/index.json.ts');
const indexResponse = indexEndpoint.GET();
assert(indexResponse.headers.get('content-type').startsWith('application/json'));
const indexText = await indexResponse.text();
const index = JSON.parse(indexText);
assert.equal(index.filter(item => item.type === 'product').length, products.length);
assert.equal(new Set(index.map(item => item.url)).size, index.length, 'Search index has duplicate URLs');
for (const product of products) assert(searchCatalog(index, '', product.categorySlug).some(item => item.url === productPath(product)), `Category filter loses ${product.slug}`);
const white = searchCatalog(index, 'white bounce houses');
assert(white.length > 0 && white.every(item => /white/.test(item.search)), 'Multiword/plural search failed');
assert(searchCatalog(index, 'WHITE  bounce house').length > 0, 'Case normalization failed');
assert.equal(searchCatalog(index, 'zzzz-no-matching-yic-model-20261214').length, 0);
assert(searchCatalog(index, 'quote').some(item => item.type === 'article'), 'Buying guides cannot be found');
assert.equal(searchPageSize, 12);
assert.deepEqual(readSearchState('?q=white+house&category=bounce-house&page=2', categories.map(category => category.slug)), { query: 'white house', category: 'bounce-house', page: 2 });
assert.deepEqual(readSearchState('?category=not-a-category&page=-3', categories.map(category => category.slug)), { query: '', category: '', page: 1 });
assert.equal(searchUrl('white & blue', 'bounce-house', 2), '/search/?q=white+%26+blue&category=bounce-house&page=2');
const searchPage = await moduleAt('src/pages/search/index.astro');
const searchSource = fs.readFileSync(path.join(root, 'src/pages/search/index.astro'), 'utf8');
const clientScript = searchSource.match(/<script>([\s\S]*?)<\/script>/)?.[1];
assert(clientScript, 'Search client script is absent');
new Script(stripTypeScriptTypes(clientScript, { mode: 'transform' }).replace(/^\s*import[^;]+;\s*$/gm, ''), { filename: 'search-client-script' });
const searchHtml = await container.renderToString(searchPage.default, { request: new Request('https://yicinflatables.com/search/?q=white'), partial: false });
assert(!searchHtml.includes('data-product-url='), 'Search HTML renders the entire product catalog');
assert(Buffer.byteLength(searchHtml) < 60000, 'Search page shell is unexpectedly large');
assert(searchHtml.includes('<noscript>') && categories.every(category => searchHtml.includes(category.name)), 'No-JavaScript category navigation is absent');
assert(searchHtml.includes('role="status"') && searchHtml.includes('id="search-retry"'), 'Search loading/failure recovery is absent');
const result = { renderedProducts, catalogPages: catalogPageCount, uniqueProducts: new Set(renderedProductUrls).size, searchItems: index.length, searchHtmlBytes: Buffer.byteLength(searchHtml), searchIndexBytes: Buffer.byteLength(indexText), searchPageSize };
console.log('Verified actual catalog templates, complete pagination, search index, multiword/category queries, query URLs and lightweight search shell.');
console.log(JSON.stringify(result));
