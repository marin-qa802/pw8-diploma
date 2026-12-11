export class ProjectsPage {
  constructor(page) {
    this.page = page;
    this.profileName = page.locator('.username').first();
    this.projectList = page.locator('.project-list, .projects');
    this.taskList = page.locator('.task-list, .tasks');
  }

  async open() {
    await this.page.goto('/projects');
  }

  // Переход на страницу проектов напрямую по URL (надежнее, чем клик по ссылке)
  async openProjects() {
    await this.page.goto('/projects');
    await this.page.waitForLoadState('networkidle');
  }

  async createProject(name) {
    // 1. Переходим на страницу создания проекта напрямую по URL
    await this.page.goto('/projects/new');
    
    // 2. Ждем появления поля ввода названия
    const nameInput = this.page.getByRole('textbox', { name: 'Название' });
    await nameInput.waitFor({ state: 'visible', timeout: 20000 });
    await nameInput.fill(name);

    // 3. Нажимаем кнопку "Создать"
    await this.page.getByRole('button', { name: 'Создать' }).click();
    
    // 4. Ждем, пока Vikunja сохранит проект (редирект на страницу проекта)
    await this.page.waitForURL(/\/projects\/\d+/, { timeout: 20000 });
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

  async logout() {
    const userMenu = this.page.locator('header button').last();
    await userMenu.click({ timeout: 15000 });
    const logoutButton = this.page.getByText(/log out|logout|выйти/i).first();
    await logoutButton.waitFor({ state: 'visible', timeout: 10000 });
    await logoutButton.click();
  }
}