// Flat ESLint config. Lints the site's TypeScript and the Node build scripts and
// browser scripts. Astro component templates are type-checked by `astro check`
// and formatted by Prettier; accessibility is gated by axe-core in Playwright,
// so this config does not pull in the astro/jsx-a11y plugin chain.
import js from '@eslint/js';
import tseslint from 'typescript-eslint';

const nodeGlobals = {
  process: 'readonly',
  console: 'readonly',
  URL: 'readonly',
  fetch: 'readonly',
  setTimeout: 'readonly',
  Buffer: 'readonly',
};

const browserGlobals = {
  window: 'readonly',
  document: 'readonly',
  localStorage: 'readonly',
  fetch: 'readonly',
  console: 'readonly',
  HTMLCanvasElement: 'readonly',
  WebGLRenderingContext: 'readonly',
  navigator: 'readonly',
  IntersectionObserver: 'readonly',
};

export default tseslint.config(
  {
    ignores: [
      'dist/**',
      '.astro/**',
      'node_modules/**',
      'src/generated/**',
      'public/vendor/**',
      'playwright-report/**',
      'test-results/**',
      '.lighthouseci/**',
      'screenshots/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,mts}'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'module' },
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'no-console': 'off',
    },
  },
  {
    // Node build/utility scripts and config.
    files: ['scripts/**/*.{mjs,js}', '*.config.mjs', 'src/site.config.mjs'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: nodeGlobals },
  },
  {
    // Browser scripts served from public/ (vendor/ is ignored above).
    files: ['public/**/*.js'],
    languageOptions: { ecmaVersion: 2021, sourceType: 'script', globals: browserGlobals },
    rules: {
      'no-empty': ['error', { allowEmptyCatch: true }],
    },
  }
);
