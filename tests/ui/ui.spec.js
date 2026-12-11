import { test, expect } from '../../src/fixtures/index.js';
import { ProjectBuilder, TaskBuilder } from '../../src/builders/index.js';
import { getCreds } from '../../src/config/creds.js';

const testUser = getCreds();

test.describe('Vikunja UI: Функциональные сценарии', () => {

  // 1. Успешная авторизация (guestPage — чистый контекст)
  test('Успешная авторизация пользователя', async ({ guestPage }) => {
    await guestPage.login.open();
    await guestPage.login.login(testUser);
    await expect.poll(() => guestPage.page.evaluate(() => window.localStorage.getItem('token'))).toBeTruthy();
  });

  // 2. Ошибка при неверном пароле (guestPage)
  test('Ошибка при вводе неверного пароля', async ({ guestPage }) => {
    await guestPage.login.open();
    await guestPage.login.login({ username: testUser.username, password: 'WrongPassword123!' });
    await expect(guestPage.login.errorMessage).toBeVisible();
  });

      test('Создание нового проекта через UI', async ({ authPage }) => {
    const project = new ProjectBuilder().build();
    await authPage.projects.createProject(project.title);
    await expect(authPage.projects.getProjectLocator(project.title)).toBeVisible({ timeout: 15000 });
  });

  test('Создание задачи внутри проекта', async ({ authPage }) => {
    const project = new ProjectBuilder().build();
    await authPage.projects.createProject(project.title);
    
    const task = new TaskBuilder().build();
    await authPage.projects.createTask(task.title);
    await expect(authPage.projects.getTaskLocator(task.title)).toBeVisible({ timeout: 15000 });
  });

  // 5. Logout (authPage)
  test('Выход из учетной записи (Logout)', async ({ authPage }) => {
    await authPage.page.goto('/projects');
    await authPage.projects.logout();
    await expect(authPage.page.getByRole('button', { name: /войти|login/i })).toBeVisible({ timeout: 15000 });
  });

});