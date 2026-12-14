import { productCatalogSearchText, productHeadingTitle, productPath, productCardImage, productImageAlt } from './site.ts';
import { catalogProducts } from './catalog-order.ts';
import { catalogMaterial, catalogReferenceSize } from './catalog-presentation.ts';
import { blogArticles } from './blog.ts';
import { normalizeSearch } from '../lib/catalog-search.ts';
import type { SearchEntry } from '../lib/catalog-search.ts';

const compactSearch = (text: string) => [...new Set(normalizeSearch(text).split(/\s+/))].join(' ');

export function catalogSearchIndex(): SearchEntry[] {
  return [
    ...catalogProducts.map((product) => {
      const size = catalogReferenceSize(product);
      return {
        type: 'product' as const, title: productHeadingTitle(product), url: productPath(product),
        category: product.categorySlug, categoryName: product.category,
        search: compactSearch(productCatalogSearchText(product)), image: productCardImage(product), alt: productImageAlt(product),
        sizeLabel: size.label, size: size.value, material: catalogMaterial(product),
      };
    }),
    ...blogArticles.map((article) => ({
      type: 'article' as const, title: article.title, url: `/blog/${article.slug}/`,
      category: '', categoryName: article.category, readTime: article.readTime,
      description: article.description,
      search: compactSearch(`${article.title} ${article.description} ${article.category} ${article.keywords}`),
    })),
  ];
}
