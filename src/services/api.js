/* global console, setTimeout -- используется в Node.js */
export class AppApi {
  static _cachedToken = null;

  constructor(request) {
    this.request = request;
    this.token = AppApi._cachedToken;
  }

  async login({ username, password }) {
    // Если токен уже есть — логин не нужен, выходим сразу
    if (this.token) return;

    const maxRetries = 3;
    let attempt = 0;

    while (attempt < maxRetries) {
      const response = await this.request.post('/api/v1/login', {
        data: { username, password },
      });

      if (response.ok()) {
        const body = await response.json();
        this.token = body.token;
        AppApi._cachedToken = this.token; // кэшируем для других экземпляров
        return;
      }

      if (response.status() === 429) {
        const retryAfter = Number(response.headers()['retry-after']) || 2;
        console.log(`[AppApi] 429 Too Many Requests. Ждём ${retryAfter}с (попытка ${attempt + 1}/${maxRetries})...`);
        await new Promise((resolve) => setTimeout(resolve, retryAfter * 1000));
        attempt++;
        continue;
      }

      throw new Error(`Login failed with status ${response.status()}`);
    }

    throw new Error(`Login failed after ${maxRetries} attempts due to rate limiting (429)`);
  }

  headers() {
    return this.token ? { Authorization: `Bearer ${this.token}` } : {};
  }

  async createProject(projectData) {
    // Vikunja v1: создание — через PUT
    return this.request.put('/api/v1/projects', { data: projectData, headers: this.headers() });
  }

  async updateProject(projectId, projectData) {
    // Vikunja v1: обновление — через POST
    return this.request.post(`/api/v1/projects/${projectId}`, { data: projectData, headers: this.headers() });
  }

  async getProjects() {
    return this.request.get('/api/v1/projects', { headers: this.headers() });
  }

  async createTask(projectId, taskData) {
    // Vikunja v1: создание задачи — тоже PUT
    return this.request.put(`/api/v1/projects/${projectId}/tasks`, { data: taskData, headers: this.headers() });
  }

  async getTask(projectId, taskId) {
    return this.request.get(`/api/v1/projects/${projectId}/tasks/${taskId}`, { headers: this.headers() });
  }

  async deleteTask(projectId, taskId) {
    // Vikunja удаляет задачу по прямому пути /api/v1/tasks/{taskId}
    return this.request.delete(`/api/v1/tasks/${taskId}`, { headers: this.headers() });
  }
}

