export type SearchEntry = {
  type: 'product' | 'article';
  title: string;
  url: string;
  category: string;
  categoryName: string;
  search: string;
  image?: string;
  alt?: string;
  sizeLabel?: string;
  size?: string;
  material?: string;
  description?: string;
  readTime?: string;
};

export const searchPageSize = 12;
export const normalizeSearch = (value: string) => value.toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}.]+/gu, ' ').trim();
const singular = (word: string) => word.length > 3 && word.endsWith('s') ? word.slice(0, -1) : word;

export function searchCatalog(items: SearchEntry[], query: string, category = '') {
  const terms = normalizeSearch(query).split(/\s+/).filter(Boolean).map(singular);
  return items.filter((item) => {
    if (category && (item.type !== 'product' || item.category !== category)) return false;
    const words = normalizeSearch(item.search).split(/\s+/).map(singular);
    return terms.every((term) => words.some((word) => word.includes(term)));
  });
}

export function readSearchState(search: string, categories: string[]) {
  const params = new URLSearchParams(search);
  const requestedCategory = params.get('category') ?? '';
  const requestedPage = Number(params.get('page'));
  return {
    query: params.get('q')?.trim() ?? '',
    category: categories.includes(requestedCategory) ? requestedCategory : '',
    page: Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1,
  };
}

export function searchUrl(query: string, category: string, page = 1) {
  const params = new URLSearchParams();
  if (query.trim()) params.set('q', query.trim());
  if (category) params.set('category', category);
  if (page > 1) params.set('page', String(page));
  return `/search/${params.size ? `?${params}` : ''}`;
}
