import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist', 'src/**/*.js']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  {
    files: [
      "src/**/*Controller.js",
      "src/**/*Routes*.js",
      "src/server.js",
      "src/db.js",
      "src/**/*Middleware.js",
      "src/logger.js",
      "src/testExecutionService.js",
    ],
    languageOptions: {
      globals: globals.node,
      parserOptions: { ecmaVersion: "latest" },
    },
    rules: {
      "no-undef": "off",
    },
  },
])
