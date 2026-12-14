import { test, expect } from '../../src/fixtures/index';
import { TaskBuilder, ProjectBuilder } from '../../src/builders/index'; // <--- Импорт из index.js

test.describe('Vikunja API', () => {

  test('Создание нового проекта', async ({ api }) => {
    // Генерируем данные через билдер
    const projectData = new ProjectBuilder().build(); 
    const response = await api.createProject(projectData);

    expect([200, 201]).toContain(response.status());
    const body = await response.json();
    
    // Проверяем ВСЕ переданные поля
    expect(body.title).toBe(projectData.title);
    expect(body.description).toBe(projectData.description); 
    expect(body.id).toBeDefined(); 
  });

  test('Получение списка проектов', async ({ api }) => {
    // Генерируем данные через билдер
    const projectData = new ProjectBuilder().build();
    const createRes = await api.createProject(projectData);
    const createdProject = await createRes.json();

    const response = await api.getProjects();
    expect(response.status()).toBe(200);
    const body = await response.json();
    
    // Проверяем, что наш проект есть в списке
    expect(Array.isArray(body)).toBe(true);
    const found = body.some(p => p.id === createdProject.id && p.title === projectData.title); // <--- Берем из билдера
    expect(found).toBeTruthy();
  });

  test('Создание задачи в проекте', async ({ api }) => {
    const projectData = new ProjectBuilder().build();
    const projRes = await api.createProject(projectData);
    const project = await projRes.json();

    const taskData = new TaskBuilder().build(); // <--- Берем из билдера
    const taskRes = await api.createTask(project.id, taskData);

    expect([200, 201]).toContain(taskRes.status());
    const task = await taskRes.json();
    
    // Проверяем ВСЕ поля задачи, включая done
    expect(task.title).toBe(taskData.title);
    expect(task.description).toBe(taskData.description); 
    expect(task.project_id).toBe(project.id); 
    expect(task.done).toBe(taskData.done); // <--- ДОБАВЛЕНО (закрывает замечание)
  });

  test('Удаление задачи и проверка, что её нет', async ({ api }) => {
    const projRes = await api.createProject(new ProjectBuilder().build());
    const proj = await projRes.json();
    
    const taskRes = await api.createTask(proj.id, new TaskBuilder().build());
    const task = await taskRes.json();
    
    const checkBefore = await api.getTaskById(task.id);
    expect(checkBefore.status()).toBe(200);
    
    const deleteRes = await api.deleteTask(proj.id, task.id);
    expect([200, 204]).toContain(deleteRes.status());     
    
    const checkAfter = await api.getTaskById(task.id);
    expect(checkAfter.status()).toBe(404);
  });

    test('Обновление названия проекта', async ({ api }) => {
    // Генерируем старое и новое название через билдер (без withTitle)
    const oldProject = new ProjectBuilder().build();
    const newProject = new ProjectBuilder().build();

    const projRes = await api.createProject(oldProject);
    const proj = await projRes.json();

    const updateRes = await api.updateProject(proj.id, { title: newProject.title });

    expect(updateRes.status()).toBe(200);
    const updated = await updateRes.json();
    expect(updated.title).toBe(newProject.title);
  });

      test('Создание проекта без названия (412)', async ({ api }) => {
    const response = await api.createProject({});
    expect(response.status()).toBe(412);

    const body = await response.json();
    expect(body.message).toContain('Invalid Data');
  });
});