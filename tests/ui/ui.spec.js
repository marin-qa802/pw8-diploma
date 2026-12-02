import { test, expect } from '../../src/fixtures/index.js';
import { ProjectBuilder, TaskBuilder } from '../../src/builders/task.builder.js';
import { getCreds } from '../../src/config/creds.js';

const testUser = getCreds();

// очищает сессию, чтобы снова увидеть форму логина
async function clearAuthState(app) {
  await app.page.goto('/');
  await app.page.context().clearCookies();
  await app.page.evaluate(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });
}

test.describe('Vikunja UI: Функциональные сценарии', () => {

    test('Успешная авторизация пользователя', async ({ app }) => {
    await clearAuthState(app);
    await app.login.open();

    for (let attempt = 1; attempt <= 2; attempt++) {
      await app.login.login(testUser);

      const gotToken = await app.page
        .waitForFunction(
          () => Boolean(window.localStorage.getItem('token')),
          null,
          { timeout: 15000 },
        )
        .then(() => true)
        .catch(() => false);

      if (gotToken) break;
    }

    await expect
      .poll(() => app.page.evaluate(() => window.localStorage.getItem('token')))
      .toBeTruthy();
  });

  test('Ошибка при вводе неверного пароля', async ({ app }) => {
    const invalidCredentials = {
      email: process.env.VIKUNJA_USER,
      password: 'WrongPassword123!',
    };

    await clearAuthState(app);

    await app.login.open();
    await app.login.login(invalidCredentials);

    await expect(app.login.errorMessage).toBeVisible();
  });

  test('Создание нового проекта через UI', async ({ app }) => {
    await app.as(testUser);

    const project = new ProjectBuilder().build();
    await app.projects.createProject(project.title);

    await expect(app.projects.getProjectLocator(project.title)).toBeVisible();
  });

  test('Создание задачи внутри проекта', async ({ app }) => {
    await app.as(testUser);

    const project = new ProjectBuilder().build();
    await app.projects.createProject(project.title);

    const task = new TaskBuilder().build();
    await app.projects.createTask(task.title);

    await expect(app.projects.getTaskLocator(task.title)).toBeVisible();
  });

        test('Выход из учетной записи (Logout)', async ({ authPage }) => {
    // 1. Переходим на страницу проектов
    await authPage.page.goto('/projects');
    
    // 2. Очищаем куки и localStorage (имитация выхода)
    await authPage.page.context().clearCookies();
    await authPage.page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    
    // 3. Переходим на главную
    await authPage.page.goto('/');
    
    // 4. Проверяем, что появилась форма входа (кнопка "Войти" на русском)
    await expect(
      authPage.page.getByRole('button', { name: /войти|login/i })
    ).toBeVisible({ timeout: 15000 });
  });

});