## Summary

<!-- What does this change and why? -->

## Type of change

- [ ] Content update (publications, molecules, text)
- [ ] Design / component change
- [ ] Build / CI / tooling
- [ ] Bug fix

## Verification checklist

- [ ] Every new claim and every structure traces to a source in `research/VERIFICATION.md`
- [ ] New molecules cite a SMILES source (PubChem CID or paper SI) in `data/molecules.json`
- [ ] `npm run build` passes (renders structures + formula gate)
- [ ] `npm run validate:data` passes
- [ ] `npm run check` (astro check) passes
- [ ] Playwright, axe, Lighthouse, and link checks pass in CI
- [ ] No em dashes in site copy

## Notes for reviewers

<!-- Anything that needs James's eyes (new structures, uncertain items, etc.) -->
