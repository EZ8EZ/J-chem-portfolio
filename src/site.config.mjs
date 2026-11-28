// Central site configuration. Edit here to set the canonical URL and to flip
// the site from private (noindex) to public.
//
// indexable:false keeps a <meta robots="noindex,nofollow"> on every page and a
// disallow-all robots.txt, so nothing is indexed until James approves launch.
// Set indexable:true only after the pre-launch checklist in README is signed off.
export const SITE = {
  // Set to the production origin once chosen (custom domain or Vercel URL).
  url: 'https://james-zhang-portfolio.vercel.app',
  title: 'James G. Zhang',
  description:
    'Research portfolio of James G. Zhang, a chemist engineering nonheme iron and metal-substituted enzymes for new-to-nature, enantioselective bond formation.',
  // Default: not indexable (noindex meta + disallow-all robots.txt). The CI
  // Lighthouse job sets SITE_INDEXABLE=true so the SEO category can score a
  // launch-ready build; production builds leave it unset and stay private until
  // launch is approved (then set this to literal true).
  indexable: process.env.SITE_INDEXABLE === 'true',
};
