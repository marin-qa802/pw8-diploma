import { faker } from '@faker-js/faker';

export class TaskBuilder {
  constructor() {
    this.task = {}; // Пустой объект
  }

  withTitle(title) {
    this.task.title = title;
    return this;
  }

  withDescription(description) {
    this.task.description = description;
    return this;
  }

  build() {
    return {
      title: this.task.title || faker.lorem.words(4), // Faker в build
      description: this.task.description || faker.lorem.sentence(), // Faker в build
      done: false,
    };
  }
}

export class ProjectBuilder {
  constructor() {
    this.project = {};
  }

  withTitle(title) {
    this.project.title = title;
    return this;
  }

  withDescription(description) {
    this.project.description = description;
    return this;
  }

  build() {
    return {
      title: this.project.title || faker.lorem.words(2), // Faker в build
      description: this.project.description || faker.lorem.sentence(), // Faker в build
    };
  }
}