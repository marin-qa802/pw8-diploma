import { test, expect } from '../../src/fixtures/index';
import { TaskBuilder, ProjectBuilder } from '../../src/builders/task.builder';

test.describe('Vikunja API', () => {

  test('Создание нового проекта', async ({ api }) => {
    const projectData = new ProjectBuilder().withTitle('Мой тестовый проект').build();
    const response = await api.createProject(projectData);

    expect([200, 201]).toContain(response.status());
    const body = await response.json();
    
    // Проверяем ВСЕ переданные поля
    expect(body.title).toBe(projectData.title);
    expect(body.description).toBe(projectData.description); 
    expect(body.id).toBeDefined(); 
  });

    test('Получение списка проектов', async ({ api }) => {
    // 1. Создаем проект
    const projectData = new ProjectBuilder().withTitle('Проект для списка').build();
    const createRes = await api.createProject(projectData);
    const createdProject = await createRes.json();

    // 2. Получаем список
    const response = await api.getProjects();
    expect(response.status()).toBe(200);
    const body = await response.json();
    
    // 3. Проверяем, что наш проект есть в списке
    expect(Array.isArray(body)).toBe(true);
    const found = body.some(p => p.id === createdProject.id && p.title === 'Проект для списка');
    expect(found).toBeTruthy();
  });

  test('Создание задачи в проекте', async ({ api }) => {
    const projectData = new ProjectBuilder().build();
    const projRes = await api.createProject(projectData);
    const project = await projRes.json();

    const taskData = new TaskBuilder().withTitle('Купить хлеб').build();
    const taskRes = await api.createTask(project.id, taskData);

    expect([200, 201]).toContain(taskRes.status());
    const task = await taskRes.json();
    
    // Проверяем ВСЕ поля задачи
    expect(task.title).toBe(taskData.title);
    expect(task.description).toBe(taskData.description); 
    expect(task.project_id).toBe(project.id); 
  });

    test('Удаление задачи и проверка, что её нет', async ({ api }) => {
    const projRes = await api.createProject(new ProjectBuilder().build());
    const proj = await projRes.json();
    
    const taskRes = await api.createTask(proj.id, new TaskBuilder().build());
    const task = await taskRes.json();
    
    // 1. Проверяем, что задача существует ДО удаления (статус 200)
    const checkBefore = await api.getTaskById(task.id);
    expect(checkBefore.status()).toBe(200); // проверка до удаления
    
    // 2. Удаляем
    const deleteRes = await api.deleteTask(proj.id, task.id);
    expect([200, 204]).toContain(deleteRes.status());     
    
    // 3. Проверяем, что задача исчезла (статус 404)
    const checkAfter = await api.getTaskById(task.id);
    expect(checkAfter.status()).toBe(404);
  });

  test('Обновление названия проекта', async ({ api }) => {
    const projRes = await api.createProject(new ProjectBuilder().withTitle('Старое имя').build());
    const proj = await projRes.json();
    
    // Используем метод updateProject
    const updateRes = await api.updateProject(proj.id, { title: 'Новое имя' });
    
    expect(updateRes.status()).toBe(200);
    const updated = await updateRes.json();
    expect(updated.title).toBe('Новое имя');
  });
});