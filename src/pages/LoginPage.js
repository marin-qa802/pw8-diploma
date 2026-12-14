export class LoginPage {
  constructor(page) {
    this.page = page;
    // Более надежный локатор: ищем поле по id="username"
    this.emailInput = page.locator('#username');
    this.passwordInput = page.locator('input[type="password"]');
    this.loginButton = page.getByRole('button', { name: /войти|login/i });
    this.errorMessage = page
      .locator('.message.danger, [role="alert"], .alert')
      .or(page.getByText(/неверное имя|wrong username|invalid|ошибка|неверный пароль/i))
      .first();  }

  async open() {
    // Переходим напрямую на страницу логина
    await this.page.goto('/login');
    // Ждем, пока поле логина точно появится и станет доступным
    await this.emailInput.waitFor({ state: 'visible', timeout: 20000 });
    // Даем Vikunja время на полную загрузку
    await this.page.waitForLoadState('networkidle');
  }

  async login(user) {
    // Если мы не на странице логина — открываем её
    if (!this.page.url().includes('/login')) {
      await this.open();
    }
    
    // Вводим логин и пароль (без лишних циклов, чтобы не было ошибок)
    await this.emailInput.fill(user.username);
    await this.passwordInput.fill(user.password);
    await this.loginButton.click();
  }
}