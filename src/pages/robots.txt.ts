import type { APIRoute } from 'astro';
import { SITE } from '../site.config.mjs';

// While the site is not approved for launch (SITE.indexable === false) robots.txt
// disallows everything, reinforcing the per-page noindex meta. Flip SITE.indexable
// to true to open it up and expose the sitemap.
export const GET: APIRoute = () => {
  const body = SITE.indexable
    ? `User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap-index.xml', SITE.url).href}\n`
    : `User-agent: *\nDisallow: /\n`;
  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
