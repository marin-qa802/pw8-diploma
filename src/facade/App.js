import { LoginPage, ProjectsPage } from '../pages/index.js';

export class App {
  constructor(page) {
    this.page = page;
    this.login = new LoginPage(page);
    this.projects = new ProjectsPage(page);
  }
}