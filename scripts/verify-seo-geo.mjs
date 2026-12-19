import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { Script } from 'node:vm';
import { categories, categoryImageAlt, categoryPath, categorySeoProfile, hasCuratedProductGalleryImageAlt, products, productCardDescription, productCatalogSearchText, productComplianceProfile, productDescription, productDetailContent, productEvidenceProfile, productFaqs, productGalleryImageAlt, productHasRentalSearchIntent, productHeadingTitle, productImageAlt, productImageKeyword, productKeyFeatures, productLeadTimeProfile, productManufacturerSupplyNote, productMetaDescription, productOrderConfirmation, productPath, productPrimaryKeyword, productSeoKeywords, productSeoTitle, sanitizeB2BCopy, sanitizeNonRentalB2BCopy } from '../src/data/site.ts';
import { blogArticles, blogTopicClusters, getRelatedBlogArticles } from '../src/data/blog.ts';
import { buyerQuestionArticles as procurementQuestionArticles } from '../src/data/buyer-question-articles.ts';
import { getBuyerGuideProfile } from '../src/data/buyer-guides.ts';
import { caseStudyCards } from '../src/data/case-studies.ts';
import { faqItems } from '../src/data/faq.ts';

const failures = [];
const clusteredBlogSlugs = Object.values(blogTopicClusters).flat();
if (clusteredBlogSlugs.length !== blogArticles.length || new Set(clusteredBlogSlugs).size !== clusteredBlogSlugs.length) {
  failures.push('Blog topic clusters must assign every article exactly once');
}
for (const slug of clusteredBlogSlugs) {
  if (!blogArticles.some((article) => article.slug === slug)) failures.push('Blog topic cluster references unknown article: ' + slug);
}
for (const article of blogArticles) {
  const related = getRelatedBlogArticles(article.slug);
  if (!related.length || related.length > 3 || related.some((item) => item.slug === article.slug)) {
    failures.push('Blog ' + article.slug + ': topic-cluster links must show 1–3 relevant sibling articles');
  }
}
const publicRoot = path.resolve('public');
const homePageSource = await readFile(path.resolve('src/pages/index.astro'), 'utf8');
const aboutPageSource = await readFile(path.resolve('src/pages/about/index.astro'), 'utf8');
const contactPageSource = await readFile(path.resolve('src/pages/contact/index.astro'), 'utf8');
const layoutSource = await readFile(path.resolve('src/layouts/SiteLayout.astro'), 'utf8');
const requestMiddlewareSource = await readFile(path.resolve('functions/_middleware.ts'), 'utf8');
const responseHeadersSource = await readFile(path.resolve('public/_headers'), 'utf8');
const bounceHouseGuideSource = await readFile(path.resolve('src/pages/inflatable-bounce-house-guide/index.astro'), 'utf8');
const waterSlideSpaceGuideSource = await readFile(path.resolve('src/pages/inflatable-water-slide-space-requirements/index.astro'), 'utf8');
const productPageSource = await readFile(path.resolve('src/pages/products/[category]/[product].astro'), 'utf8');
const productCatalogPaginationSource = await readFile(path.resolve('src/pages/products/page/[page].astro'), 'utf8');
const categoryPaginationSource = await readFile(path.resolve('src/pages/products/[category]/page/[page].astro'), 'utf8');
const sitemapSource = await readFile(path.resolve('src/pages/sitemap.xml.ts'), 'utf8');
const coreSitemapPaths = [
  '/', '/products/', '/about/', '/about/manufacturer-profile/', '/factory-evidence/',
  '/case-studies/', '/commercial-inflatable-buyer-index/', '/commercial-inflatable-buyer-index/methodology/',
  '/contact/', '/blog/', '/inflatable-bounce-house-guide/', '/inflatable-water-slide-space-requirements/',
  '/faq/', '/shipping/',
];
const indexableSitePaths = [
  ...coreSitemapPaths,
  ...caseStudyCards.map((caseStudy) => `/case-studies/${caseStudy.id}/`),
  ...blogArticles.map((article) => `/blog/${article.slug}/`),
  ...categories.map((category) => categoryPath(category)),
  ...products.map((product) => productPath(product)),
];
if (!sitemapSource.includes("...caseStudyCards.map((caseStudy) => `/case-studies/${caseStudy.id}/`)")
  || !sitemapSource.includes("...blogArticles.map((article) => `/blog/${article.slug}/`)")
  || !sitemapSource.includes('...categories.map((category) => categoryPath(category))')
  || !sitemapSource.includes('...products.map((product) => productPath(product))')
  || coreSitemapPaths.some((url) => !sitemapSource.includes(`'${url}'`))) {
  failures.push('Canonical sitemap must include the core indexable pages and every case study, buyer guide, category, and product URL');
}
if (new Set(indexableSitePaths).size !== indexableSitePaths.length) {
  failures.push('Canonical sitemap source data contains duplicate indexable page URLs');
}
const analyticsApiSource = await readFile(path.resolve('functions/api/analytics.ts'), 'utf8');
const inquiryEventsReceiverSource = await readFile(path.resolve('google-apps-script/YICInquiryEvents.gs'), 'utf8');
if (!productPageSource.includes('const customerFacingDimensions =')
  || /<strong>\{product\.dimensions\s*\|\|\s*['"]Custom dimensions available['"]\}<\/strong>/.test(productPageSource)
  || /name: ['"]Reference dimensions['"], value: product\.dimensions/.test(productPageSource)) {
  failures.push('Product page template exposes the internal custom-dimensions placeholder in visible specifications or Product JSON-LD');
}
if (!layoutSource.includes('aria-controls="product-categories-menu"')
  || !layoutSource.includes('role="group" aria-label="Product categories" inert')
  || !layoutSource.includes('const updateProductsExpanded = () =>')
  || !layoutSource.includes("addEventListener('focusin', updateProductsExpanded)")
  || !layoutSource.includes("addEventListener('mouseenter', updateProductsExpanded)")
  || !layoutSource.includes('productsMenu.inert = !isOpen')) {
  failures.push('Product navigation must associate its category list with the trigger and expose desktop hover and keyboard expansion state');
}
if (!/id="nav-search-form"[^>]*\shidden(?:\s|>)/.test(layoutSource)
  || !layoutSource.includes('searchForm.hidden = !isOpen')
  || !layoutSource.includes('aria-controls="nav-search-form"')) {
  failures.push('Closed site-search controls must be removed from keyboard navigation and kept synchronized with their toggle');
}

const duplicates = (label, values) => {
  const groups = new Map();
  for (const value of values) {
    const normalized = String(value).trim().toLowerCase().replace(/\s+/g, ' ');
    if (!normalized) continue;
    groups.set(normalized, (groups.get(normalized) ?? 0) + 1);
  }
  const duplicateCount = [...groups.values()].filter((count) => count > 1).length;
  if (duplicateCount) failures.push(label + ': ' + duplicateCount + ' duplicate value group(s)');
};

let productGalleryImageCount = 0;
let curatedProductGalleryAltCount = 0;

duplicates('Primary keywords', products.map(productPrimaryKeyword));
duplicates('Product H1 titles', products.map(productHeadingTitle));
duplicates('SEO titles', products.map(productSeoTitle));
duplicates('Meta descriptions', products.map(productMetaDescription));
for (const product of products) {
  if (/^[a-z]/.test(productSeoTitle(product))) failures.push(product.productSlug + ': product SEO title starts with a lowercase word');
}
if (!productCatalogPaginationSource.includes('More Commercial Inflatable Models — Page {page}')
  || !categoryPaginationSource.includes('More {category.name} Models — Page {page}')) {
  failures.push('Every noindex catalog pagination page must identify its page number in the visible H1');
}
duplicates('Product lead descriptions', products.map((product) => sanitizeB2BCopy(product, productDescription(product))));
duplicates('Product image ALT descriptions', products.map(productImageAlt));

const pilotProducts = Object.fromEntries([
  'commercial-grade-white-bounce-house',
  'commercial-inflatable-water-slide-manufacturer',
  'commercial-inflatable-obstacle-course-for-sale',
].map((slug) => [slug, products.find((product) => product.productSlug === slug)]));
const pilotFacts = {
  'commercial-grade-white-bounce-house': { dimensions: '3 x 3 x 2.4 m', material: 'Commercial grade 0.55mm (1000D, 18 OZ) PVC' },
  'commercial-inflatable-water-slide-manufacturer': { dimensions: '8 x 4.5 x 6 m', material: 'Commercial grade 0.55mm (1000D, 18 OZ) PVC' },
  'commercial-inflatable-obstacle-course-for-sale': { dimensions: '9 x 3.5 x 3 m', material: 'Commercial grade 0.55mm (1000D, 18 OZ) PVC' },
};
for (const [slug, product] of Object.entries(pilotProducts)) {
  if (!product) {
    failures.push('Phase 5 product-page pilot is missing from the catalog: ' + slug);
    continue;
  }
  if (product.dimensions !== pilotFacts[slug].dimensions || product.material !== pilotFacts[slug].material) {
    failures.push(slug + ': phase 5 must preserve the verified catalog dimensions and material');
  }
  const title = productSeoTitle(product);
  const description = productMetaDescription(product);
  if (title.length > 62) failures.push(slug + ': pilot SEO title exceeds 62 characters');
  if (description.length > 158) failures.push(slug + ': pilot meta description exceeds 158 characters');
  if (/\b(?:from\s+\$?\d|\b\d+(?:\.\d{2})?\s?USD|in stock|\d+ reviews?)\b/i.test(title + ' ' + description)) {
    failures.push(slug + ': quote-led product page must not invent price, stock, or review claims');
  }
}
const whiteBouncePilot = pilotProducts['commercial-grade-white-bounce-house'];
if (whiteBouncePilot && (!productSeoTitle(whiteBouncePilot).toLowerCase().includes('commercial white bounce house')
  || !productMetaDescription(whiteBouncePilot).includes(whiteBouncePilot.dimensions))) {
  failures.push('Phase 5 white bounce-house pilot must retain its mapped purchase query and catalog reference dimensions');
}
const obstaclePilot = pilotProducts['commercial-inflatable-obstacle-course-for-sale'];
if (obstaclePilot && (!productMetaDescription(obstaclePilot).toLowerCase().includes('commercial inflatable obstacle course')
  || !productMetaDescription(obstaclePilot).includes(obstaclePilot.dimensions)
  || !/factory quote/i.test(productMetaDescription(obstaclePilot)))) {
  failures.push('Phase 5 obstacle-course pilot needs product-specific metadata, accurate reference dimensions, and a quotation CTA');
}
const waterSlidePilot = pilotProducts['commercial-inflatable-water-slide-manufacturer'];
if (waterSlidePilot) {
  const materialFaq = productFaqs(waterSlidePilot).find((faq) => /which material is listed/i.test(faq.question));
  if (!materialFaq || !materialFaq.answer.includes(waterSlidePilot.material) || /\bTPU\b/i.test(materialFaq.answer)) {
    failures.push('Phase 5 water-slide pilot material FAQ must match the catalog and avoid conflicting material suggestions');
  }
  if (productFaqs(waterSlidePilot).some((faq) => /related buying searches/i.test(faq.answer))) {
    failures.push('Phase 5 water-slide pilot FAQ must not expose keyword-research phrasing to buyers');
  }
}
for (const category of categories) {
  const alt = categoryImageAlt(category);
  if (alt.length < 60 || alt.length > 125) failures.push(category.slug + ': category hero ALT must be 60–125 characters');
}

for (const product of products) {
  const alt = productImageAlt(product);
  if (alt.length < 60 || alt.length > 125) failures.push(product.slug + ': product image ALT must be concise (60–125 characters)');
  if (/\b(?:image|photo)\s*\d+\b/i.test(alt)) failures.push(product.slug + ': product image ALT uses a generic photo-number label');
  if (/\bcommercial\s+commercial\b/i.test(alt)) failures.push(product.slug + ': product image ALT repeats “commercial”');
  if (/pictured target, lane, court|pictured structure shown in the product catalog/i.test(alt)) failures.push(product.slug + ': product image ALT uses a generic category description');
  if (/\breference (?:size|dimensions|footprint)|\bcustom dimensions available\b|\b\d+(?:\.\d+)?\s*(?:mm|oz|denier)\b|\b\d+(?:\.\d+)?\s*[x×]\s*\d/i.test(alt)) failures.push(product.slug + ': product image ALT repeats technical specification data');
  if (!alt.toLowerCase().includes(productImageKeyword(product).toLowerCase())) failures.push(product.slug + ': product image ALT omits its mapped image keyword');
  if (/\blisted (?:at|for)\s+in\b|\blisted for for\b/i.test(alt)) failures.push(product.slug + ': product image ALT contains broken dimension wording');
  if (/(?:,\s*)?\b(?:and|or|with|for|to|a|an|the)$/i.test(alt)) failures.push(product.slug + ': product image ALT ends with an incomplete phrase');
  const curatedGalleryAlts = product.imageAlts ?? [];
  if (curatedGalleryAlts.length > product.images.length) failures.push(product.slug + ': gallery has more ALT records than images');
  const normalizedCuratedGalleryAlts = curatedGalleryAlts.map((galleryAlt) => galleryAlt.trim().toLowerCase().replace(/\s+/g, ' '));
  if (new Set(normalizedCuratedGalleryAlts).size !== normalizedCuratedGalleryAlts.length) {
    failures.push(product.slug + ': manually curated gallery ALT values are duplicated within the product page');
  }
  curatedGalleryAlts.forEach((galleryAlt, index) => {
    if (!galleryAlt.trim()) failures.push(product.slug + ': curated gallery ALT ' + (index + 1) + ' is empty');
    if (galleryAlt.length < 60 || galleryAlt.length > 125) failures.push(product.slug + ': curated gallery ALT ' + (index + 1) + ' must be 60–125 characters');
    if (/\b(?:image|photo)\s*\d+\b/i.test(galleryAlt)) failures.push(product.slug + ': curated gallery ALT uses a generic photo-number label');
    if (/(?:,\s*)?\b(?:and|or|with|for|to|a|an|the)$/i.test(galleryAlt)) failures.push(product.slug + ': curated gallery ALT ends with an incomplete phrase');
  });
  const resolvedGalleryAlts = product.images.map((_image, index) => productGalleryImageAlt(product, index).trim());
  productGalleryImageCount += resolvedGalleryAlts.length;
  resolvedGalleryAlts.forEach((galleryAlt, index) => {
    if (hasCuratedProductGalleryImageAlt(product, index)) curatedProductGalleryAltCount += 1;
    else failures.push(product.slug + ': gallery image ' + (index + 1) + ' is missing image-specific ALT text');
    if (!galleryAlt) failures.push(product.slug + ': selected gallery image ' + (index + 1) + ' has no descriptive ALT for the main image');
    if (galleryAlt.length < 60 || galleryAlt.length > 125) failures.push(product.slug + ': selected gallery image ' + (index + 1) + ' ALT must be 60–125 characters');
    if (/\breference (?:size|dimensions|footprint)|\bcustom dimensions available\b|\b(?:TPU|PVC|Oxford fabric)\b|\b\d+(?:\.\d+)?\s*(?:mm|oz|denier)\b|\b\d+(?:\.\d+)?\s*[x×]\s*\d/i.test(galleryAlt)) {
      failures.push(product.slug + ': selected gallery image ' + (index + 1) + ' ALT repeats technical specification data');
    }
    if (/\b(?:image|photo)\s*\d+\b/i.test(galleryAlt)) failures.push(product.slug + ': selected gallery ALT uses a generic photo-number label');
    if (/(?:,\s*)?\b(?:and|or|with|for|to|a|an|the)$/i.test(galleryAlt)) failures.push(product.slug + ': selected gallery ALT ends with an incomplete phrase');
  });
}

duplicates('Product gallery image ALT descriptions', products.flatMap((product) => product.images.map((_image, index) => productGalleryImageAlt(product, index))));

async function checkImageAltSource(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const filePath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await checkImageAltSource(filePath);
      continue;
    }
    if (!entry.name.endsWith('.astro')) continue;
    const source = await readFile(filePath, 'utf8');
    if (/['"]@type['"]\s*:\s*['"]FAQPage['"]/.test(source)) {
      failures.push(filePath + ': commercial site pages should retain visible FAQs without publishing FAQPage markup that is ineligible for Google FAQ rich results');
    }
    for (const match of source.matchAll(/<img\b[^>]*>/gs)) {
      const imageTag = match[0];
      if (!/\balt\s*=/.test(imageTag)) failures.push(filePath + ': image element is missing an ALT attribute');
      const quotedAlt = imageTag.match(/\balt=(['"])(.*?)\1/s);
      if (quotedAlt && quotedAlt[2].length > 125) failures.push(filePath + ': image ALT exceeds 125 characters: ' + quotedAlt[2].slice(0, 80));
      if (quotedAlt && /^\s*$/.test(quotedAlt[2])) {
        const buttonStart = source.lastIndexOf('<button', match.index);
        const buttonContext = buttonStart >= 0 ? source.slice(buttonStart, match.index) : '';
        if (!filePath.endsWith(path.join('products', '[category]', '[product].astro')) || !/data-image/.test(buttonContext) || !/aria-label=/.test(buttonContext)) {
          failures.push(filePath + ': empty ALT is only allowed on accessible product-gallery selector thumbnails');
        }
      }
    }
  }
}

await checkImageAltSource(path.resolve('src'));

const llmsSource = await readFile(path.resolve('public/llms.txt'), 'utf8');
if (/TPU across (?:the|its) (?:inflatable )?product catalog|uses commercial TPU across/i.test(llmsSource)) {
  failures.push('public/llms.txt presents TPU as a catalog-wide material instead of a model-specific material');
}

for (const article of blogArticles) {
  if (article.image && (!article.image.alt.trim() || article.image.alt.length > 125)) {
    failures.push('Blog ' + article.slug + ': image ALT is missing or exceeds 125 characters');
  }
}

for (const caseStudy of caseStudyCards) {
  if (!caseStudy.alt.trim() || caseStudy.alt.length > 125) failures.push('Case study ' + caseStudy.id + ': image ALT is missing or exceeds 125 characters');
}

for (const category of categories) {
  const profile = categorySeoProfile(category.name);
  const questions = profile.faq.map((faq) => faq.question.trim().toLowerCase().replace(/\s+/g, ' '));
  if (new Set(questions).size !== questions.length) failures.push(category.slug + ': category FAQ contains duplicate questions');
  if (profile.title.length > 62) failures.push(category.slug + ': category title exceeds 62 characters');
  if (profile.description.length > 158) failures.push(category.slug + ': category meta description exceeds 158 characters');
}
const categoryFaqQuestions = categories.flatMap((category) => categorySeoProfile(category.name).faq.map((faq) => faq.question));
duplicates('Category FAQ questions across categories', categoryFaqQuestions);
const coreFaqCategories = categories.filter((category) => !['Inflatable Water Park', 'Inflatable Water Slide'].includes(category.name));
const coreCategoryFaqCount = coreFaqCategories.reduce((count, category) => count + categorySeoProfile(category.name).faq.length, 0);
if (coreFaqCategories.length !== 10 || coreCategoryFaqCount !== 60) {
  failures.push('The ten core product categories must provide exactly 60 distinct, category-specific buyer questions');
}
if (categories.some((category) => categorySeoProfile(category.name).faq.length < 6)) {
  failures.push('Every product category must provide at least six buyer questions');
}

for (const [categoryName, phrase] of [
  ['Bounce House', /inflatable bounce house manufacturers/i],
  ['Inflatable Water Slide', /commercial inflatable water slides/i],
  ['Inflatable Games', /blow up soccer/i],
]) {
  if (!phrase.test(categorySeoProfile(categoryName).keywords ?? '')) {
    failures.push(categoryName + ': missing its mapped Semrush buyer-intent keyword');
  }
}
const bounceHouseProfile = categorySeoProfile('Bounce House');
if (!/Guangzhou, China bounce house manufacturer/i.test(bounceHouseProfile.intro)
  || !/US market/i.test(bounceHouseProfile.intro)
  || !/MOQ from one unit/i.test(bounceHouseProfile.description)) {
  failures.push('Bounce House category must clarify YIC manufacturing location, US buyer market, and one-unit MOQ');
}

const connectFourProductTitles = products
  .filter((product) => ['inflatable-connect-4-basketball', 'inflatable-basketball-connect-4-game', 'connect-four-basketball-inflatable'].includes(product.productSlug))
  .map((product) => productPrimaryKeyword(product).toLowerCase());
if (connectFourProductTitles.length !== 3
  || new Set(connectFourProductTitles).size !== 3
  || !connectFourProductTitles.some((keyword) => keyword.includes('outdoor'))
  || !connectFourProductTitles.some((keyword) => keyword.includes('indoor'))
  || !connectFourProductTitles.some((keyword) => keyword.includes('custom-size'))) {
  failures.push('Basketball Connect Four products must retain distinct outdoor, indoor, and custom-size keyword targets');
}

const customConnectFour = products.find((product) => product.productSlug === 'connect-four-basketball-inflatable');
const connectFourFaqs = customConnectFour ? productFaqs(customConnectFour) : [];
if (!customConnectFour
  || /shown in an indoor venue/i.test(productDetailContent(customConnectFour).purpose)
  || !/made-to-order model/i.test(productDetailContent(customConnectFour).purpose)
  || !/^How does the custom-size basketball Connect Four game work\?$/i.test(connectFourFaqs[0]?.question ?? '')
  || !/FEC programs/.test(productCardDescription(customConnectFour))) {
  failures.push('Custom Connect Four page must retain custom-size positioning, a non-duplicated FAQ, and correct FEC capitalization');
}

const redirectsSource = await readFile(path.resolve('public/_redirects'), 'utf8');
const redirectLines = redirectsSource.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
const connectFourRedirectIndex = redirectLines.findIndex((line) => line.startsWith('/product/commercial-connect-four-inflatable-basketball-game/ '));
const productRootRedirectIndex = redirectLines.findIndex((line) => line === '/product /products/ 301');
const productWildcardRedirectIndex = redirectLines.findIndex((line) => line === '/product/* /products/:splat 301');
if (connectFourRedirectIndex < 0
  || !redirectLines[connectFourRedirectIndex].includes('/products/inflatable-games/inflatable-connect-4-basketball/ 301')
  || productRootRedirectIndex < 0
  || connectFourRedirectIndex > productRootRedirectIndex
  || productWildcardRedirectIndex < productRootRedirectIndex) {
  failures.push('Legacy commercial Connect Four URL must permanently redirect to the outdoor Connect 4 basketball product before the legacy product wildcard');
}

if (/complete compliance documents|without distributor markups|genuine 0\.55\s*mm|certified anchor D-rings|high-frequency heat-sealed internal baffles/i.test(homePageSource)) {
  failures.push('Homepage contains a broad material, certification, construction, or price claim that is not scoped to a confirmed product');
}
if (!/title="Commercial Inflatable Equipment Manufacturer for Rental Businesses \| YIC"/.test(homePageSource)
  || !/<h1>Commercial Inflatable Equipment Manufacturer for Rental Businesses<\/h1>/.test(homePageSource)
  || !/commercial inflatable equipment for rental businesses/i.test(homePageSource)
  || !/Factory Direct/.test(homePageSource)
  || !/rental companies to purchase as business equipment/i.test(homePageSource)) {
  failures.push('Homepage must distinguish YIC as the factory manufacturer and supplier to rental-business buyers, including in its SEO title and H1');
}
if (!/name="Destination"/.test(contactPageSource) || !/name="Timeline"/.test(contactPageSource)) {
  failures.push('Inquiry form is missing structured destination or delivery-timing fields used in the submitted message');
}
const contactInlineScript = contactPageSource.match(/<script define:vars=\{[^>]*\}>([\s\S]*?)<\/script>/)?.[1];
if (!contactInlineScript) {
  failures.push('Contact form inline script could not be found for JavaScript syntax validation');
} else {
  try {
    new Script(contactInlineScript, { filename: 'contact-form-inline.js' });
  } catch (error) {
    failures.push('Contact form inline script is not valid browser JavaScript: ' + error.message);
  }
}
if (!requestMiddlewareSource.includes("url.hostname.toLowerCase() !== 'www.yicinflatables.com'")
  || !requestMiddlewareSource.includes("url.hostname = 'yicinflatables.com';")
  || !requestMiddlewareSource.includes('status: 301')) {
  failures.push('WWW requests must permanently redirect to the canonical host while preserving path and query');
}
if (!/Strict-Transport-Security:\s*max-age=31536000/i.test(responseHeadersSource)
  || !/X-Frame-Options:\s*SAMEORIGIN/i.test(responseHeadersSource)
  || !/^\/\*\s*\r?\n\s+Strict-Transport-Security:/m.test(responseHeadersSource)
  || !/\/\_astro\/\*\s*\r?\n\s+Cache-Control:\s*public,\s*max-age=31536000,\s*immutable/i.test(responseHeadersSource)) {
  failures.push('Cloudflare Pages headers must use valid path-rule syntax, retain security headers, and cache fingerprinted Astro assets immutably');
}
if (!bounceHouseGuideSource.includes('image={bounceHouse ? productDetailImage(bounceHouse) : undefined}')
  || !bounceHouseGuideSource.includes('src={productDetailImage(bounceHouse)}')
  || !waterSlideSpaceGuideSource.includes('image={waterSlide ? productDetailImage(waterSlide) : undefined}')
  || !waterSlideSpaceGuideSource.includes('src={productDetailImage(waterSlide)}')) {
  failures.push('Buyer guide feature and social images must use the existing optimized product-detail image variants');
}
if (!aboutPageSource.includes('src={feedbackDisplayImage}')
  || !aboutPageSource.includes('width="1400" height="2961"')) {
  failures.push('About page feedback image must use the optimized full image with intrinsic dimensions');
}
if (productPageSource.includes('class="sourcing-card-copy">{detail.purpose}')) {
  failures.push('Product sourcing card repeats the product purpose already used in the lead description');
}
if (!productPageSource.includes("detail.template !== 'application' && <article class=\"product-sourcing-card\">")
  || !productPageSource.includes('detail.applications.map((application) => <li><strong>{application.title}</strong><span>{application.text}</span></li>)')) {
  failures.push('Product application content must appear once per page template');
}
if (!productPageSource.includes('aria-label={`Show product photo ${index + 1} of ${product.images.length} for ${displayTitle}`')
  || !productPageSource.includes('productGalleryThumbnail(image)} alt=""')
  || !productPageSource.includes('data-alt={galleryAlt}')
  || !productPageSource.includes('image: [productDetailImage(product), ...product.images]')) {
  failures.push('Product gallery thumbnails must be decorative inside labeled controls, update the main image ALT, and expose all gallery images in Product schema');
}

const contentRepetition = new Map();
for (const product of products) {
  const key = product.category + ' | ' + productDetailContent(product).purpose.trim().toLowerCase().replace(/\s+/g, ' ');
  contentRepetition.set(key, (contentRepetition.get(key) ?? 0) + 1);
}
for (const [key, count] of contentRepetition) {
  if (count >= 5) failures.push('Product detail purpose is shared by ' + count + ' products: ' + key.slice(0, 110));
}

let categoryProductCount = 0;
for (const category of categories) {
  const categoryProducts = products.filter((product) => product.categorySlug === category.slug);
  if (categoryProducts.length !== category.count) {
    failures.push(category.name + ': category count lists ' + category.count + ' products but catalog contains ' + categoryProducts.length);
  }
  categoryProductCount += categoryProducts.length;
  const profile = categorySeoProfile(category.name);
  if (profile.faq.length < 6) failures.push(category.name + ': category page must include at least six buyer FAQs');
  if (new Set(profile.faq.map((faq) => faq.question.trim().toLowerCase())).size !== profile.faq.length) {
    failures.push(category.name + ': category FAQ questions contain duplicates');
  }
  if (profile.related.some((related) => !categories.some((item) => item.name === related))) {
    failures.push(category.name + ': related category contains a broken category reference');
  }
  const sanitizedFaqs = profile.faq.map((faq) => sanitizeNonRentalB2BCopy(faq.question + ' ' + faq.answer));
  if (sanitizedFaqs.some((faq) => /\ba\s+commercial equipment fleets\b/i.test(faq))) {
    failures.push(category.name + ': category FAQ has a singular/plural fleet agreement error');
  }
}
if (categoryProductCount !== products.length) failures.push('Category pages cover ' + categoryProductCount + ' products but catalog contains ' + products.length);
if (new Set(categories.map(categoryPath)).size !== categories.length) failures.push('Category pages contain duplicate public URLs');

const grayClimbingWall = products.find((product) => product.productSlug === 'blow-up-rock-climbing-wall');
const multicolorClimbingWall = products.find((product) => product.productSlug === 'inflatable-rock-climbing-wall-for-sale');
if (!grayClimbingWall || !multicolorClimbingWall) {
  failures.push('The two distinct commercial climbing-wall models must remain listed separately');
} else {
  for (const product of [grayClimbingWall, multicolorClimbingWall]) {
    if (product.dimensions !== '10 x 10 x 7.8 m' || product.material !== 'Commercial grade 0.55mm (1000D, 18 OZ) PVC') {
      failures.push(product.productSlug + ': confirmed climbing-wall dimensions or material changed');
    }
  }
  const grayCopy = [productDescription(grayClimbingWall), productDetailContent(grayClimbingWall).purpose].join(' ');
  const multicolorCopy = [productDescription(multicolorClimbingWall), productDetailContent(multicolorClimbingWall).purpose].join(' ');
  if (!/gray.{0,50}climbing face|gray hold-covered climbing face/i.test(grayCopy) || !/red-and-white/i.test(grayCopy)) {
    failures.push('Gray climbing-wall model copy is missing its gray face or red-and-white base distinction');
  }
  if (!/red-and-blue/i.test(multicolorCopy) || !/yellow/i.test(multicolorCopy)) {
    failures.push('Multicolor climbing-wall model copy is missing its red-and-blue face or yellow base distinction');
  }
  for (const product of [grayClimbingWall, multicolorClimbingWall]) {
    const firstQuestion = productFaqs(product)[0]?.question ?? '';
    if (/\bwall\s+inflatable\s+rock\s+climbing\s+wall\b/i.test(firstQuestion) || !/^What is this inflatable rock climbing wall designed for\?/i.test(firstQuestion)) {
      failures.push(product.productSlug + ': climbing-wall FAQ opening question is awkward or malformed');
    }
  }
}

for (const slug of ['inflatable-connect-4-basketball', 'inflatable-basketball-connect-4-game', 'connect-four-basketball-inflatable']) {
  const product = products.find((item) => item.productSlug === slug);
  const meta = product ? productMetaDescription(product) : '';
  if (!product || /\b(?:and|or|with|for|to|the|a|an|of|in|player)$/i.test(meta.trim().replace(/[.!?]+$/, ''))) {
    failures.push(slug + ': Connect Four metadata is missing or ends mid-phrase');
  }
}

for (const product of products) {
  const primaryKeyword = productPrimaryKeyword(product);
  const heading = productHeadingTitle(product);
  const meta = productMetaDescription(product);
  const structuredKeywords = productSeoKeywords(product);
  const leadDescription = sanitizeB2BCopy(product, productDescription(product));
  const faqs = productFaqs(product);
  const leadTime = productLeadTimeProfile(product);
  const orderConfirmation = productOrderConfirmation(product);
  const detail = productDetailContent(product);
  const evidence = productEvidenceProfile(product);
  const compliance = productComplianceProfile(product);
  const cardDescription = productCardDescription(product);
  if (cardDescription.length > 220) failures.push(product.slug + ': product-card description exceeds 220 characters');
  if (/[,.]\s*[,.]|[.!?]\s*,/.test(meta)) failures.push(product.slug + ': meta description contains adjacent punctuation');
  if (/\.\d+\.\s*Suited to\b/i.test(cardDescription)) failures.push(product.slug + ': product-card description contains a decimal-dimension fragment');
  if (/(?:[,;:.]\s*|\s+)(?:a|an|the|and|or|with|for|to)$/i.test(cardDescription)) {
    failures.push(product.slug + ': product-card description ends with an incomplete phrase');
  }
  if (/custom dimensions available|listed reference size is project-specific size/i.test([
    productDescription(product),
    cardDescription,
    productKeyFeatures(product).join(' '),
    productFaqs(product).map((faq) => faq.question + ' ' + faq.answer).join(' '),
    productCatalogSearchText(product),
    productMetaDescription(product),
    JSON.stringify(detail),
    JSON.stringify(evidence),
    productOrderConfirmation(product),
  ].join(' '))) {
    failures.push(product.slug + ': customer-facing product copy exposes the internal “custom dimensions available” catalog value');
  }
  if (/\breference size\b|\bcustom dimensions available\b|\b(?:TPU|PVC|Oxford fabric)\b|\b\d+(?:\.\d+)?\s*(?:mm|oz|denier)\b|\b\d+(?:\.\d+)?\s*[x×]\s*\d/i.test(cardDescription)) {
    failures.push(product.slug + ': product-card description repeats technical dimensions or material specifications');
  }
  const catalogSearchText = productCatalogSearchText(product);
  const features = productKeyFeatures(product).join(' ');
  const faqText = faqs.map((faq) => `${faq.question} ${faq.answer}`).join(' ');
  const faqInputText = JSON.stringify(faqs);
  if (/[.!?]{2,}/.test(faqText)) failures.push(product.slug + ': product FAQ contains repeated sentence punctuation');
  if (faqs.some((faq) => /\b(?:for this model\?|Can this model be used for bubble soccer|How do I choose the right bumper-ball size\?|Can YIC customize colors, logos, or quantities\?|What should a commercial operator plan for repeated use of this model\?|Can  be used|for a  factory quote)\b/i.test(faq.question))) {
    failures.push(product.slug + ': product FAQ question is generic, unpersonalized, or has a missing model name');
  }
  if (faqs.some((faq) => /\b(?:positioned around\s*\.|what keywords and information|related (?:buyer |buying )?searches include|search intent|keyword research)\b/i.test(faq.question + ' ' + faq.answer))) {
    failures.push(product.slug + ': product FAQ contains internal keyword-planning language or an empty keyword list');
  }
  const visibleProductText = [
    leadDescription,
    detail.productType,
    detail.primaryBuyer,
    detail.purpose,
    ...detail.applications.flatMap((item) => [item.title, item.text]),
    ...detail.planningPoints,
    ...detail.customization,
    detail.operationNote,
    ...detail.quoteItems,
    orderConfirmation,
    evidence.specification,
    evidence.procurement,
    evidence.productionRecord,
    compliance.summary,
    compliance.eu,
    compliance.us,
    compliance.fire,
    compliance.scope,
    'Minimum order quantity: 1 unit',
    cardDescription,
    catalogSearchText,
    faqText,
    faqInputText,
    features,
  ].join(' ');
  if (/\b(?:search intent|search focus|search listing|lead the page'?s search|target keyword strategy)\b/i.test(visibleProductText)) {
    failures.push(product.slug + ': generated product-page copy contains internal SEO-planning language');
  }
  if (/\b(?:related (?:buyer|buying|product )?searches include|related buyer terms include|supporting buyer searches|buyers researching this format|search interest spans|this listing is positioned for buyers searching|final feature list should follow|image-led configuration)\b/i.test(visibleProductText)) {
    failures.push(product.slug + ': visible product copy exposes keyword-research phrasing or editorial instructions');
  }
  if (product.productSlug === 'white-bounce-house-with-double-slide') {
    const buyerFacingProductCopy = [leadDescription, ...detail.applications.map((item) => item.text), ...features, cardDescription, catalogSearchText].join(' ');
    if (!/\b(?:built-in|includes|with)\b[^.]{0,80}\bball pit\b/i.test(buyerFacingProductCopy)) {
      failures.push(product.slug + ': confirmed built-in ball pit is missing from buyer-facing product copy');
    }
    if (!/ball pit/i.test(primaryKeyword)) failures.push(product.slug + ': primary keyword omits the confirmed ball-pit feature');
    if (/confirm whether a ball pit|images do not confirm a ball pit|ask yic to confirm whether one can be included/i.test(faqText)) {
      failures.push(product.slug + ': FAQ still treats the built-in ball pit as unconfirmed');
    }
  }
  const generatedCopy = sanitizeB2BCopy(product, visibleProductText);
  if (!/\bTPU\b/i.test(product.material) && /\bTPU\b/i.test(generatedCopy)) {
    failures.push(product.slug + ': generated product-page text claims TPU although the catalog lists ' + product.material);
  }
  if (!primaryKeyword || !heading || !meta) failures.push(product.slug + ': missing a public SEO field');
  if (/\bcommercial\s+commercial\b/i.test(structuredKeywords)) failures.push(product.slug + ': product structured-data keywords repeat the commercial qualifier');
  if (meta.length > 158) failures.push(product.slug + ': product meta description exceeds 158 characters');
  if (meta.startsWith('YIC manufactures commercial inflatables for ')) {
    failures.push(product.slug + ': product meta description falls back to generic catalog wording');
  }
  if (faqs.length !== 6) failures.push(product.slug + ': expected exactly 6 product FAQs, found ' + faqs.length);
  if (!faqs.some((faq) => /minimum order quantity.{0,40}1 unit/i.test(faq.answer))) {
    failures.push(product.slug + ': missing the confirmed 1-unit MOQ from the product FAQ');
  }
  if (!/\bMOQ\s+1\s+unit\b/i.test(catalogSearchText)) failures.push(product.slug + ': missing the confirmed 1-unit MOQ from the product search index');
  if (new Set(faqs.map((faq) => faq.question.trim().toLowerCase())).size < 6) failures.push(product.slug + ': product FAQs are not sufficiently distinct');
  if (leadTime.range !== 'Confirmed in quotation') failures.push(product.slug + ': production timing must be confirmed for the specific order');
  if (!/production timing and warranty terms are confirmed for this model and order/i.test(orderConfirmation)) failures.push(product.slug + ': order confirmation must leave timing and warranty scope model-specific');
  // Owner-restored warranty/lead-time labels are verified against rendered templates
  // and Product JSON-LD by verify-product-content-quality.mjs; order scope stays explicit.
  if (compliance.badge !== 'Confirm for selected model') failures.push(product.slug + ': documentation badge must direct buyers to confirm model scope');
  if (!productHasRentalSearchIntent(product) && /\b(?:for rent|rentals? available|book (?:a )?rental|local rental service|hire this)\b/i.test(leadDescription)) failures.push(product.slug + ': ordinary B2B lead description reads like a rental-service offer');
  if (productHasRentalSearchIntent(product) && !/factory-direct supply for commercial operators|does not provide local consumer rentals/i.test(productManufacturerSupplyNote(product))) failures.push(product.slug + ': missing manufacturer-supply clarification for rental search intent');
  if (/\bcommercial\s+commercial\b|party commercial fleets|\b(\w+)(?:\s+\1)+\b/i.test(leadDescription + ' ' + orderConfirmation)) failures.push(product.slug + ': generated copy contains a repeated or malformed phrase');
  const grammarIssue = generatedCopy.match(/\b(?:the\s+the|this\s+the|the\s+a|the\s+an|commercial\s+commercial|rental\s+rental|slide\s+slide|and\s+and)\b/i);
  if (grammarIssue) failures.push(product.slug + ': generated copy contains malformed phrase “' + grammarIssue[0] + '”');
  const reviewAdjustIssue = visibleProductText.match(/\breview(?:\s+the)?\s+adjust\b/i);
  if (reviewAdjustIssue) failures.push(product.slug + ': generated product output contains malformed phrase “' + reviewAdjustIssue[0] + '”');
  const customizationGrammarIssue = visibleProductText.match(/\bCustomization options include (?:adjust|review|confirm|plan|specify|add|include|choose|select|check|send|provide)\b/i);
  if (customizationGrammarIssue) failures.push(product.slug + ': generated product output contains an imperative after “Customization options include”');
  if (/\d+(?:\.\d+)?\s*x\s*\d+(?:\.\d+)?\s*x\s*\d+(?:\.\d+)?m\s+m\b/i.test(product.dimensions)) failures.push(product.slug + ': dimensions contain a duplicated unit');
  if (!/custom dimensions available/i.test(product.dimensions) && /\d+(?:\.\d+)?\s*x\s*\d+(?:\.\d+)?\s*x\s*\d+(?:\.\d+)?\s*m\b/i.test(product.dimensions)
    && !/^\d+(?:\.\d+)?\s+x\s+\d+(?:\.\d+)?\s+x\s+\d+(?:\.\d+)?\s+m$/i.test(product.dimensions.trim())) {
    failures.push(product.slug + ': metric dimensions are not normalized to “L x W x H m” format');
  }
  if (!detail.purpose || !features.trim()) failures.push(product.slug + ': missing product-specific purpose or features');
}

if (!faqItems.some((faq) => /minimum order quantity/i.test(faq.question) && /1 unit/i.test(faq.answer))) {
  failures.push('Site-wide buyer FAQ does not state the confirmed 1-unit MOQ');
}
if (!contactPageSource.includes('href="#quote-form"')) failures.push('Contact page hero is missing a direct link to the inquiry form');
if (!contactPageSource.includes('data-appearance="interaction-only"')) failures.push('Contact form Turnstile should only show interaction when required');
if (!layoutSource.includes('analyticsWindow.gtag = function')) failures.push('Google tag must expose gtag on window for lead events');
for (const eventName of ['form_start', 'form_blocked', 'form_submit_attempt', 'form_submit_success', 'form_submit_error']) {
  if (!contactPageSource.includes(`'${eventName}'`) || !analyticsApiSource.includes(`'${eventName}'`)) {
    failures.push('Inquiry funnel event is missing from the contact page or analytics API: ' + eventName);
  }
}
for (const eventName of ['page_view', 'whatsapp_click', 'quote_click', 'email_click', 'form_start', 'form_blocked', 'form_submit_attempt', 'form_submit_success', 'form_submit_error']) {
  if (!inquiryEventsReceiverSource.includes(`'${eventName}'`)) {
    failures.push('Inquiry event is accepted by the API but not handled by the Google Sheets receiver: ' + eventName);
  }
}
if (!inquiryEventsReceiverSource.includes("const TARGET_SHEET_NAME = '工作表2'")) {
  failures.push('Inquiry event receiver must preserve the existing production event table');
}
const moqLeadTimeArticle = blogArticles.find((article) => article.slug === 'inflatable-moq-lead-time-and-quotation');
if (!moqLeadTimeArticle || !/minimum order quantity is 1 unit|orders starting at 1 unit/i.test(moqLeadTimeArticle.intro + ' ' + moqLeadTimeArticle.sections.map((section) => section.body).join(' '))) {
  failures.push('MOQ and lead-time guide does not state the confirmed 1-unit MOQ');
}

const whiteBounce = products.find((product) => product.productSlug === 'modern-white-bounce-houses');
if (whiteBounce) {
  const whiteCopy = [productDescription(whiteBounce), productDetailContent(whiteBounce).purpose, ...productKeyFeatures(whiteBounce)].join(' ').toLowerCase();
  if (!whiteBounce.dimensions.startsWith('3 x 2.5 x 2.5 m')) failures.push('White Bounce House: listed dimensions were not normalized correctly');
  if (/\b(slide|ball pit|basketball hoop)\b/.test(whiteCopy)) failures.push('White Bounce House: copy claims a combo feature not present in its supplied product name');
}

for (const article of blogArticles) {
  if (/\b(?:semrush|keyword research|search results?|search intent|target keyword|prompt research|related searches|content cluster)\b/i.test(JSON.stringify(article))) {
    failures.push('Blog ' + article.slug + ': customer-facing article data contains research-process language');
  }
  const profile = getBuyerGuideProfile(article.category);
  if (!profile.decision || profile.checklist.length < 3 || profile.risks.length < 3 || profile.factoryQuestions.length < 3 || profile.faqs.length < 2) {
    failures.push('Blog ' + article.slug + ': missing buyer-guide decision content');
  }
}

for (const category of categories) {
  if (/\b(?:search interest spans|search results?|search intent|target keyword|prompt research|semrush)\b/i.test(JSON.stringify(categorySeoProfile(category.name)))) {
    failures.push(category.name + ': customer-facing category copy contains keyword-research commentary');
  }
}

const buyerQuestionArticles = procurementQuestionArticles;
if (procurementQuestionArticles.length !== 10) {
  failures.push('Expected 10 distinct procurement question articles, found ' + procurementQuestionArticles.length);
}
duplicates('Buyer guide SEO titles', buyerQuestionArticles.map((article) => article.metaTitle ?? article.title));
for (const article of buyerQuestionArticles) {
  if ((article.metaTitle ?? article.title).length + ' | YIC'.length > 62) failures.push('Blog ' + article.slug + ': SEO title exceeds the site title limit');
  if (article.description.length > 158) failures.push('Blog ' + article.slug + ': meta description exceeds the site description limit');
  if (!article.buyerFramework || article.buyerFramework.checklist.length < 4 || article.buyerFramework.risks.length < 3 || article.buyerFramework.factoryQuestions.length < 4) {
    failures.push('Blog ' + article.slug + ': missing article-specific procurement framework');
  }
  if (!article.faqs || article.faqs.length < 4 || new Set(article.faqs.map((faq) => faq.question.trim().toLowerCase())).size !== article.faqs.length) {
    failures.push('Blog ' + article.slug + ': missing or duplicate article-specific FAQs');
  }
  for (const link of article.internalLinks ?? []) {
    if (!link.href.startsWith('/')) failures.push('Blog ' + article.slug + ': internal link is not a local path: ' + link.href);
  }
  for (const slug of article.relatedProductSlugs ?? []) {
    if (!products.some((product) => product.productSlug === slug)) failures.push('Blog ' + article.slug + ': unknown related product slug ' + slug);
  }
  if (article.image) {
    const pathname = decodeURIComponent(article.image.src.split('?')[0]);
    const assetPath = path.resolve(publicRoot, '.' + pathname);
    try {
      const file = await stat(assetPath);
      if (!file.isFile() || file.size === 0) failures.push('Blog ' + article.slug + ': missing or empty image ' + article.image.src);
    } catch {
      failures.push('Blog ' + article.slug + ': missing image ' + article.image.src);
    }
  }
}

const manufacturerGuide = buyerQuestionArticles.find((article) => article.slug === 'how-to-choose-commercial-inflatable-manufacturer');
if (!manufacturerGuide || !/Chinese Inflatable Suppliers/i.test(manufacturerGuide.title) || !/buy commercial inflatables online/i.test(manufacturerGuide.keywords)) {
  failures.push('Manufacturer sourcing guide is missing its Chinese-supplier and online-buying search intent');
}
if (manufacturerGuide && (!manufacturerGuide.sections.some((section) => /documented order trail/i.test(section.heading))
  || !manufacturerGuide.faqs?.some((faq) => /buy commercial inflatables online/i.test(faq.question))
  || !manufacturerGuide.relatedProductSlugs?.includes('shark-inflatable-water-slide-with-pool')
  || !manufacturerGuide.internalLinks?.some((link) => link.href === '/products/inflatable-water-slide/shark-inflatable-water-slide-with-pool/'))) {
  failures.push('Manufacturer sourcing guide is missing online-order guidance or the shark water-slide product link');
}

const sharkWaterSlide = products.find((product) => product.productSlug === 'shark-inflatable-water-slide-with-pool');
if (!sharkWaterSlide || !productFaqs(sharkWaterSlide).some((faq) => /different shark graphics or other marine designs/i.test(faq.question))) {
  failures.push('Shark water-slide product is missing its product-specific customization FAQ');
}

const slideCategoryProfile = categorySeoProfile('Inflatable Slide');
const waterSlideCategoryProfile = categorySeoProfile('Inflatable Water Slide');
const leadTimeGuide = buyerQuestionArticles.find((article) => article.slug === 'inflatable-moq-lead-time-and-quotation');
const leadTimeCopy = leadTimeGuide
  ? [leadTimeGuide.answer, leadTimeGuide.intro, ...leadTimeGuide.sections.map((section) => section.heading + ' ' + section.body), leadTimeGuide.buyerFramework.decision, ...(leadTimeGuide.faqs ?? []).flatMap((faq) => [faq.question, faq.answer])].join(' ')
  : '';
if (/wholesale water slides|water slides for sale/i.test(slideCategoryProfile.title + ' ' + slideCategoryProfile.description + ' ' + slideCategoryProfile.keywords + ' ' + slideCategoryProfile.h1)) {
  failures.push('Inflatable Slide category targets the dedicated water-slide category search intent');
}
if (!waterSlideCategoryProfile || !slideCategoryProfile.related.includes('Inflatable Water Slide')) {
  failures.push('Inflatable Slide category is missing its link path to the dedicated water-slide category');
}
if (!leadTimeGuide || /5[–-]14\s*(?:work|working)\s*days/i.test(leadTimeCopy)) {
  failures.push('Inflatable lead-time guide contains an unverified fixed production-time claim');
}

const onlineBuyingGuide = blogArticles.find((article) => article.slug === 'where-to-buy-commercial-bounce-houses-online');
const qualityGuide = blogArticles.find((article) => article.slug === 'what-defines-high-quality-commercial-inflatables');
if (!onlineBuyingGuide || !/where to buy bounce houses/i.test(onlineBuyingGuide.keywords)
  || !onlineBuyingGuide.faqs?.some((faq) => /auctions and liquidation/i.test(faq.question))) {
  failures.push('Commercial bounce-house sourcing guide is missing online-buying or auction intent');
}
if (!qualityGuide || !/high quality inflatables online/i.test(qualityGuide.keywords)
  || !qualityGuide.faqs?.some((faq) => /thicker material/i.test(faq.question))) {
  failures.push('Commercial inflatable quality guide is missing its online-buying or material-evaluation intent');
}
for (const article of [onlineBuyingGuide, qualityGuide].filter(Boolean)) {
  const copy = [article.title, article.description, article.intro, ...article.sections.map((section) => section.body), ...(article.faqs ?? []).flatMap((faq) => [faq.question, faq.answer])].join(' ');
  if (article.description.length > 158 || (article.metaTitle ?? article.title).length + ' | YIC'.length > 62) {
    failures.push('Blog ' + article.slug + ': title or description exceeds the site metadata limit');
  }
  if (/80%\s*to\s*150%|Plato\s+0\.55|24-hour inflation|frequently fail insurance inspections|rated for high wind loads/i.test(copy)) {
    failures.push('Blog ' + article.slug + ': contains an unverified price, brand, test, insurance, or load-rating claim');
  }
  if (!article.answer || !article.updated || !article.buyerFramework || !article.internalLinks?.length) {
    failures.push('Blog ' + article.slug + ': missing direct answer, revision date, buyer framework, or supporting links');
  }
}

const reportOpportunitySlugs = [
  'custom-shark-water-slide-design-guide',
  'water-walking-ball-vs-water-ball',
  'inflatable-manufacturers-in-usa-buyer-guide',
  'commercial-inflatable-playground-and-ball-pit-buying-guide',
  'commercial-christmas-inflatables-buying-guide',
  'donde-comprar-toboganes-inflables-comerciales',
];
for (const slug of reportOpportunitySlugs) {
  const article = blogArticles.find((item) => item.slug === slug);
  if (!article) {
    failures.push('Missing Semrush report opportunity article: ' + slug);
    continue;
  }
  if ((article.metaTitle ?? article.title).length + ' | YIC'.length > 62 || article.description.length > 158) {
    failures.push('Blog ' + slug + ': title or description exceeds the site metadata limit');
  }
  if (!article.answer || !article.updated || !article.buyerFramework || !article.internalLinks?.length || (article.faqs?.length ?? 0) < 4) {
    failures.push('Blog ' + slug + ': missing answer-first, updated, procurement framework, internal links, or FAQs');
  }
  if ((article.relatedProductSlugs ?? []).some((productSlug) => !products.some((product) => product.productSlug === productSlug))) {
    failures.push('Blog ' + slug + ': references an unknown catalog product');
  }
  if (article.imageProductSlug && !products.some((product) => product.productSlug === article.imageProductSlug)) {
    failures.push('Blog ' + slug + ': references an unknown article image product');
  }
  if ((article.internalLinks ?? []).some((link) => link.href.startsWith('/blog/') && !blogArticles.some((item) => link.href === '/blog/' + item.slug + '/'))) {
    failures.push('Blog ' + slug + ': contains a broken internal blog link');
  }
}
const spanishWaterSlideGuide = blogArticles.find((article) => article.slug === 'donde-comprar-toboganes-inflables-comerciales');
if (spanishWaterSlideGuide?.language !== 'es') failures.push('Spanish water-slide buyer guide is missing its Spanish document language');

for (const caseStudy of caseStudyCards) {
  if (!caseStudy.description || !caseStudy.buyerFocus || !caseStudy.alt) failures.push('Case study ' + caseStudy.id + ': missing citation-ready project detail');
  if (!caseStudy.relatedProductSlug && !caseStudy.relatedCategorySlug) failures.push('Case study ' + caseStudy.id + ': missing related catalog path');
  const relatedProduct = products.find((product) => product.productSlug === caseStudy.relatedProductSlug);
  if (caseStudy.relatedProductSlug && !relatedProduct) failures.push('Case study ' + caseStudy.id + ': related catalog product does not exist');
  if (relatedProduct && /\bfor rent\b/i.test(relatedProduct.title)) failures.push('Case study ' + caseStudy.id + ': related catalog link targets consumer rental intent');
  for (const asset of [caseStudy.image, caseStudy.buyerReference?.image].filter(Boolean)) {
    const pathname = decodeURIComponent(asset.split('?')[0]);
    const assetPath = path.resolve(publicRoot, '.' + pathname);
    try {
      const file = await stat(assetPath);
      if (!file.isFile() || file.size === 0) failures.push('Case study ' + caseStudy.id + ': missing or empty asset ' + asset);
    } catch {
      failures.push('Case study ' + caseStudy.id + ': missing asset ' + asset);
    }
  }
}

if (failures.length) {
  console.error('SEO/GEO release validation failed (' + failures.length + ' issue' + (failures.length === 1 ? '' : 's') + '):');
  for (const failure of failures) console.error('- ' + failure);
  process.exit(1);
}

console.log('Verified SEO/GEO release quality for ' + products.length + ' products, ' + blogArticles.length + ' buyer guides and ' + caseStudyCards.length + ' case studies.');
console.log('Verified 60 category-specific buyer questions across the ten core categories, with dedicated water-park and water-slide FAQs retained.');
console.log('Checked ' + productGalleryImageCount + ' product gallery images. ' + curatedProductGalleryAltCount + ' have image-specific ALT descriptions.');
console.log('Verified canonical sitemap route coverage for ' + indexableSitePaths.length + ' indexable pages.');
