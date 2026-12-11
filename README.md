# Дипломный проект: Фреймворк для UI + API тестов (Vikunja)

Фреймворк для автоматизации тестирования веб-приложения Vikunja на Playwright.

## Стек
* JavaScript / Node.js
* Playwright
* Allure Reporter + Allure TestOps
* GitHub Actions (CI/CD)

## 🚀 Установка и запуск

1. Клонируйте репозиторий:
   `git clone https://github.com/marin-qa802/pw8-diploma.git`
2. Установите зависимости:
   `npm install`
3. Установите браузеры Playwright:
   `npx playwright install`

4. Создайте файл `.env` в корне проекта и заполните его по образцу `.env.example`:
    ```env
    BASE_URL=https://try.vikunja.io
    VIKUNJA_USER=your_login
    VIKUNJA_PASSWORD=your_password
    ALLURE_ENDPOINT=https://allure.qa.guru
    ALLURE_TOKEN=your_allure_token
    ALLURE_PROJECT_ID=your_project_id
    ```


## 📁 Структура проекта

- `tests/ui/`, `tests/api/` — тесты (5 UI + 5 API + 1 Setup + 1 негативный API)
- `src/pages/` — Page Object'ы
- `src/facade/` — фасад, тесты получают его из фикстуры
- `src/builders/` — билдеры тестовых данных (faker только здесь)
- `src/fixtures/` — фикстура с фасадом
- `src/services/` — API-клиент
- `.github/workflows/tests.yml` — CI: прогон, отправка в Allure TestOps, уведомление в Telegram


## 🏃‍♂️ Команды запуска

**Запустить все тесты (UI + API):**
```bash
npx playwright test
```
### Запустить только UI тесты
```bash
 npx playwright test tests/ui
```
### Запустить только API тесты
```bash
npx playwright test tests/api
```
### Посмотреть Playwright HTML-отчет
```bash
npx playwright show-report
```
### Сгенерировать и открыть Allure Report локально
```bash
npx allure generate allure-results --clean -o allure-report 
npx allure open allure-report
```

## 📊 Отчетность и CI/CD

В проекте настроен CI/CD через GitHub Actions. После каждого пуша
запускаются все 12 тестов, результаты загружаются в Allure TestOps,
а бот присылает уведомление о статусе прогона в Telegram.

### Прогон в GitHub Actions
<img src="screenshots/github-actions.jpg" alt="GitHub Actions" width="800">

### Локальный Allure Report
<img src="screenshots/allure-report.jpg" alt="Allure Report" width="800">

### Запуск в Allure TestOps
<img src="screenshots/testops-launch.jpg" alt="Allure TestOps" width="800">

### Уведомление в Telegram
<img src="screenshots/telegram.jpg" alt="Telegram Notification" width="400">

### Playwright HTML-отчёт
<img src="screenshots/playwright-report.jpg" alt="Playwright Report" width="800">


