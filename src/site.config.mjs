// Central site configuration. Edit here to set the canonical URL and to flip
// the site from private (noindex) to public.
//
// indexable:false keeps a <meta robots="noindex,nofollow"> on every page and a
// disallow-all robots.txt, so nothing is indexed until James approves launch.
// Set indexable:true only after the pre-launch checklist in README is signed off.
// Resolve the production origin so canonical URLs and the Open Graph image
// (the link preview / text-message thumbnail) point at the real deployed domain.
// On Vercel, VERCEL_PROJECT_PRODUCTION_URL is the project's production domain
// (the custom domain once one is assigned, otherwise the .vercel.app URL); set
// SITE_URL to override. The literal fallback is only used for local builds.
const productionUrl =
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'https://james-zhang-portfolio.vercel.app');

export const SITE = {
  url: productionUrl,
  title: 'James G. Zhang',
  description:
    'Research portfolio of James G. Zhang, a chemist engineering nonheme iron and metal-substituted enzymes for new-to-nature, enantioselective bond formation.',
  // Default: not indexable (noindex meta + disallow-all robots.txt). The CI
  // Lighthouse job sets SITE_INDEXABLE=true so the SEO category can score a
  // launch-ready build; production builds leave it unset and stay private until
  // launch is approved (then set this to literal true).
  indexable: process.env.SITE_INDEXABLE === 'true',
};
