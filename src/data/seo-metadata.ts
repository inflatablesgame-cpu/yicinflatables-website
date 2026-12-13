import reviewedMetadata from './seo-metadata.json' with { type: 'json' };

type PageMetadata = { title?: string; heading?: string; description?: string };

/** Reviewed copy shared by page markup, social previews and structured data. */
export function pageMetadata(pathname: string): PageMetadata {
  const path = pathname === '/' ? '/' : `${pathname.replace(/\/+$/, '')}/`;
  return (reviewedMetadata as Record<string, PageMetadata>)[path] ?? {};
}
