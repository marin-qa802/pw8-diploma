import { test, expect } from '../../src/fixtures/index.js';
import { ProjectBuilder, TaskBuilder } from '../../src/builders/index.js';
import { getCreds } from '../../src/config/creds.js';

const testUser = getCreds();

test.describe('Vikunja UI: Функциональные сценарии', () => {

  // 1. Успешная авторизация (гость)
  test('Успешная авторизация пользователя', async ({ guestLogin }) => {
    await guestLogin.open();
    await guestLogin.login(testUser);
    await expect.poll(() => guestLogin.page.evaluate(() => window.localStorage.getItem('token'))).toBeTruthy();
  });

  // 2. Ошибка при неверном пароле (гость)
  test('Ошибка при вводе неверного пароля', async ({ guestLogin }) => {
    await guestLogin.open();
    await guestLogin.login({ username: testUser.username, password: 'WrongPassword123!' });
    await expect(guestLogin.errorMessage).toBeVisible();
  });

  // 3. Создание проекта (авторизованный)
  test('Создание нового проекта через UI', async ({ authProjects }) => {
    const project = new ProjectBuilder().build();
    await authProjects.createProject(project.title);
    await expect(authProjects.getProjectLocator(project.title)).toBeVisible({ timeout: 15000 });
  });

  // 4. Создание задачи (авторизованный)
  test('Создание задачи внутри проекта', async ({ authProjects }) => {
    const project = new ProjectBuilder().build();
    await authProjects.createProject(project.title);

    const task = new TaskBuilder().build();
    await authProjects.createTask(task.title);
    await expect(authProjects.getTaskLocator(task.title)).toBeVisible({ timeout: 15000 });
  });

  // 5. Logout (авторизованный)
  test('Выход из учетной записи (Logout)', async ({ authProjects, authPage }) => {
    await authPage.goto('/projects');
    await authProjects.logout();
    await expect(authPage.getByRole('button', { name: /войти|login/i })).toBeVisible({ timeout: 15000 });
  });

});