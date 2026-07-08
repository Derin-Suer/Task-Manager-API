const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    // no body
  }

  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }

  return data;
}

export const api = {
  register: (email, password) =>
    request('/auth/register', { method: 'POST', body: { email, password } }),

  login: (email, password) =>
    request('/auth/login', { method: 'POST', body: { email, password } }),

  getTasks: (token) => request('/tasks', { token }),

  createTask: (token, task) =>
    request('/tasks', { method: 'POST', body: task, token }),

  updateTask: (token, id, updates) =>
    request(`/tasks/${id}`, { method: 'PUT', body: updates, token }),

  deleteTask: (token, id) =>
    request(`/tasks/${id}`, { method: 'DELETE', token }),
};
