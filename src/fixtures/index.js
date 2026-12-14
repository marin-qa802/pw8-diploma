import { test as base, expect } from '@playwright/test';
import { LoginPage, ProjectsPage } from '../pages/index.js';
import { AppApi } from '../services/index.js';
import { getCreds } from '../config/creds.js';

export const test = base.extend({
  // API-клиент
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

  // ГОСТЬ — LoginPage в чистом контексте (без сохранённой сессии)
  guestLogin: async ({ browser }, use) => {
    const context = await browser.newContext({
      storageState: { cookies: [], origins: [] },
    });
    const page = await context.newPage();
    await use(new LoginPage(page));
    await context.close();
  },

  // АВТОРИЗОВАННЫЙ — LoginPage (для проверки, что после Logout видна кнопка «Войти»)
  authLogin: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  // АВТОРИЗОВАННЫЙ — ProjectsPage (для создания проекта/задачи, Logout)
  authProjects: async ({ page }, use) => {
    await use(new ProjectsPage(page));
  },

  // Page для теста Logout (проверка кнопки «Войти» после выхода)
  authPage: async ({ page }, use) => {
    await use(page);
  },

  // Для auth.setup.js — нужен app.page
  app: async ({ page }, use) => {
    await use({ page });
  },
});

export { expect };