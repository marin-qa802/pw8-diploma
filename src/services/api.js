export class AppApi {
  constructor(request) {
    this.request = request;
    this.token = null;
  }

  async login({ username, password }) {
    const maxRetries = 3;
    let attempt = 0;

    while (attempt < maxRetries) {
      const response = await this.request.post('/api/v1/login', {
        data: { username, password },
      });

      if (response.ok()) {
        const body = await response.json();
        this.token = body.token;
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
    return this.request.put('/api/v1/projects', { data: projectData, headers: this.headers() });
  }

  async updateProject(projectId, projectData) {
    return this.request.post(`/api/v1/projects/${projectId}`, { data: projectData, headers: this.headers() });
  }

  async getProjects() {
    return this.request.get('/api/v1/projects', { headers: this.headers() });
  }

  async createTask(projectId, taskData) {
    return this.request.put(`/api/v1/projects/${projectId}/tasks`, { data: taskData, headers: this.headers() });
  }

  async getTaskById(taskId) {
    return this.request.get(`/api/v1/tasks/${taskId}`, { headers: this.headers() });
  }

  async deleteTask(projectId, taskId) {
    return this.request.delete(`/api/v1/tasks/${taskId}`, { headers: this.headers() });
  }
}