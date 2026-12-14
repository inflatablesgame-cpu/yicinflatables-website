import { catalogSearchIndex } from '../../data/search-index';

export function GET() {
  return new Response(JSON.stringify(catalogSearchIndex()), {
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=3600', 'X-Robots-Tag': 'noindex' },
  });
}
