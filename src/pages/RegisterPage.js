export class ProjectsPage {
  constructor(page) {
    this.page = page;
    this.profileName = page.locator('.username').first();
    this.projectList = page.locator('.project-list, .projects');
    this.taskList = page.locator('.task-list, .tasks');
    
    // Локаторы для меню пользователя и кнопки выхода
    this.userMenu = page.locator('.user-menu, [aria-label="User Menu"], header button').last();
    this.logoutButton = page.getByText(/log out|logout|выйти/i).first();
  }

  async open() {
    await this.page.goto('/projects');
  }

  async createProject(name) {
    await this.page.getByRole('link', { name: 'Проекты' }).click();
    await this.page.getByRole('link', { name: 'Создать проект' }).click();

    const nameInput = this.page.getByRole('textbox', { name: 'Название' });
    await nameInput.waitFor({ state: 'visible', timeout: 15000 });
    await nameInput.fill(name);

    await Promise.all([
      this.page.waitForURL(/\/projects\/\d+/, { timeout: 15000 }),
      this.page.getByRole('button', { name: 'Создать' }).click(),
    ]);
  }

  async createTask(taskName) {
    const addInput = this.page.getByRole('textbox', { name: 'Добавить задачу…' });
    await addInput.waitFor({ state: 'visible', timeout: 15000 });
    await addInput.fill(taskName);

    const addBtn = this.page.getByRole('button', { name: 'Добавить' });
    if (await addBtn.isVisible()) {
      await addBtn.click();
    } else {
      await addInput.press('Enter');
    }

    await this.page.getByText(taskName).first().waitFor({ state: 'visible', timeout: 15000 });
  }

  getProjectLocator(name) {
    return this.page
      .getByRole('link', { name })
      .or(this.page.getByText(name, { exact: true }))
      .first();
  }

  getTaskLocator(name) {
    return this.page.getByText(name).first();
  }

  async openProject(projectName) {
    await this.page.getByText(projectName).first().click();
  }

  // === ИСПРАВЛЕННЫЙ LOGOUT (без запасных путей) ===
  async logout() {
    // 1. Открываем меню пользователя
    await this.userMenu.click();
    
    // 2. Ждем появления кнопки "Выйти" и кликаем
    await this.logoutButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.logoutButton.click();
    
    // НИКАКИХ localStorage.clear() ! Если кнопка не найдена — тест упадет, и мы узнаем, что UI сломан.
  }
}
