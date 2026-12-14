import { test as base, expect } from '@playwright/test';
import { App } from '../facade/index.js';
import { AppApi } from '../services/index.js';
import { getCreds } from '../config/creds.js';

export const test = base.extend({
  app: async ({ page }, use) => {
    await use(new App(page));
  },

  api: async ({ playwright }, use) => {
    const request = await playwright.request.newContext({
      baseURL: process.env.BASE_URL || 'https://try.vikunja.io',
    });
    const apiService = new AppApi(request);
    const { username, password } = getCreds();
    await apiService.login({ username, password });
    await use(apiService);
    await request.dispose();
  },

  // ГОСТЬ (чистый контекст БЕЗ сохраненной сессии)
  guestPage: async ({ browser }, use) => {
    const context = await browser.newContext({
      storageState: { cookies: [], origins: [] } // <--- Явно пустое состояние
    });
    const page = await context.newPage();
    await use(new App(page));
    await context.close();
  },

  // АВТОРИЗОВАННЫЙ (использует сессию из storageState)
  authPage: async ({ page }, use) => {
    await use(new App(page));
  },
});

export { expect };