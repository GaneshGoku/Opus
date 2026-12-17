import js from '@eslint/js';
import globals from 'globals';
export default [
  { ignores: ['**/dist/**', '**/coverage/**'] },
  js.configs.recommended,
  { files: ['server/**/*.js'], languageOptions: { globals: globals.node } },
  {
    files: ['client/src/**/*.{js,jsx}'],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
];
