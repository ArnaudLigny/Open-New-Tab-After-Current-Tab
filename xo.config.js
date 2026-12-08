import globals from 'globals';

/**
@type {import('xo').FlatXoConfig}
*/
const xoConfig = [
  {
    files: ['xo.config.js', 'gulpfile.js', 'playwright.config.js', 'tests/**', 'docs/store-promotional/generator/**'],
    rules: {
      'import-x/no-extraneous-dependencies': ['error', {devDependencies: true}],
      'n/no-extraneous-import': 'off',
    },
  },
  {
    // Playwright fixture functions require arrow functions with object destructuring
    // (e.g. `({}, use) =>`) which conflicts with object-shorthand and no-empty-pattern.
    files: ['tests/fixtures.js'],
    rules: {
      'object-shorthand': 'off',
      'no-empty-pattern': 'off',
    },
  },
  {
    space: true,
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.webextensions,
      },
    },
    rules: {
      'unicorn/prefer-module': 'off',
      'unicorn/prefer-top-level-await': 'off',
    },
  },
  {
    // The options page is an extension page filled at runtime with i18n strings:
    // SEO / social meta tags and static text content do not apply.
    files: ['src/options.html'],
    rules: {
      '@html-eslint/require-meta-description': 'off',
      '@html-eslint/require-open-graph-protocol': 'off',
      '@html-eslint/require-title': 'off',
      '@html-eslint/require-content': 'off',
    },
  },
  {
    // Local source of the store promotional images, rendered to PNG (not published as a page).
    // The arrow <svg> gets its geometry at runtime.
    files: ['docs/store-promotional/generator/promo.html'],
    rules: {
      '@html-eslint/require-open-graph-protocol': 'off',
      '@html-eslint/svg-require-viewbox': 'off',
    },
  },
  {
    ignores: [
      'build/**',
    ],
  },
];

export default xoConfig;
