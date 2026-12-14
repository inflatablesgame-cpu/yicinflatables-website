import { products } from './site.ts';

export const catalogPageSize = 16;
// Keep the balanced first-page selection and paginate the same sequence.
const featuredSlugs = [
  'bounce-house--modern-white-bounce-houses-1',
  'bounce-house--white-wedding-bounce-house-9',
  'bounce-house-combo--pink-bounce-house-with-slide-and-ball-pit-8',
  'bounce-house-combo--all-white-bounce-house-with-slide-9',
  'inflatable-obstacle-course--wipeout-inflatable-obstacle-course-for-sale-2',
  'inflatable-obstacle-course--dinosaur-inflatable-obstacle-course-5',
  'inflatable-slide--inflatable-pirate-ship-slide-2',
  'inflatable-water-slide--shark-inflatable-water-slide-with-pool-20',
  'inflatable-games--commercial-inflatable-carnival-games-2',
  'inflatable-games--commercial-inflatable-batting-cage-6',
  'inflatable-water-park--commercial-inflatable-paddle-boat-pool-for-sale-1',
  'inflatable-water-park--floating-island-inflatable-water-park-2',
  'inflatable-theme-park--adventure-play-inflatable-park-1',
  'advertising-inflatable--inflatable-logo-display-1',
  'inflatable-mechanical-games--commercial-mechanical-bull-for-sale-1',
  'inflatable-tent--heavy-duty-outdoor-event-marquee-1',
];
const featured = featuredSlugs.flatMap((slug) => products.find((product) => product.slug === slug) ?? []);
const featuredSet = new Set(featured.map((product) => product.slug));
export const catalogProducts = [...featured, ...products.filter((product) => !featuredSet.has(product.slug))];
export const catalogTotalPages = Math.ceil(catalogProducts.length / catalogPageSize);
export function catalogPage(page: number) {
  return catalogProducts.slice((page - 1) * catalogPageSize, page * catalogPageSize);
}
