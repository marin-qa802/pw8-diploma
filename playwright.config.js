import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

export default defineConfig({
  globalTimeout: 3_600_000,
  testDir: './tests',
  fullyParallel: false, // Лучше false для стабильности
  forbidOnly: !!process.env.CI,
    // Запускаем в 1 поток, чтобы избежать Rate Limit (429) на Vikunja при параллельном логине
  retries: process.env.CI ? 2 : 1,
  workers: 1,
  timeout: process.env.CI ? 90_000 : 60_000,

  reporter: [
    ['html', { open: 'never' }],
    ['allure-playwright', { outputFolder: 'allure-results' }],
  ],

  use: {
    baseURL: process.env.BASE_URL || 'https://try.vikunja.io',
    locale: 'ru-RU',
    screenshot: 'on',
    trace: 'on-first-retry',
  },

  projects: [
    // 1. Проект SETUP (создает сессию через auth.setup.js)
    {
      name: 'setup',
      testMatch: /auth\.setup\.js/,
      use: {
        // Setup не должен читать старую сессию, он создает новую
        storageState: undefined, 
      },
    },
       // 2. Проект API (использует токен из .env)
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        ...devices['Desktop Chrome'],
        extraHTTPHeaders: {
          'Authorization': `Bearer ${process.env.VIKUNJA_TOKEN}`,
          'Content-Type': 'application/json',
        },
      },
      dependencies: ['setup'], 
    },
    // 3. Проект UI (использует готовую сессию от setup)
    {
      name: 'ui',
      testDir: './tests/ui',
      use: {
        ...devices['Desktop Chrome'],
        storageState: 'playwright/.auth/user.json', // <--- Берет сессию от setup
      },
      dependencies: ['setup'], // <--- Ждет, пока setup завершится
    },
  ],
});