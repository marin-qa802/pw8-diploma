// @ts-nocheck
import js from "@eslint/js";
import playwright from "eslint-plugin-playwright";
import globals from "globals"; 

export default [
  js.configs.recommended,
  {
    // Это правило применяется ко ВСЕМ файлам в проекте
    languageOptions: {
      globals: {
        ...globals.node, // Для api.js, fixtures/index.js (process, console, setTimeout)
      },
    },
  },
  {
    // Это правило применяется ТОЛЬКО к тестам и конфигу Playwright
    files: ['tests/**/*.{js,mjs,cjs}', '**/*.spec.js', 'playwright.config.js', 'playwright.config.ts'],
    ...playwright.configs['flat/recommended'],
    languageOptions: {
      globals: {
        ...globals.browser, // Для window внутри page.evaluate()
        ...globals.node,    
      }, 
    },
    rules: {
      'playwright/no-focused-test': 'error',
      'no-unused-vars': 'warn',
    },
  }, 
];