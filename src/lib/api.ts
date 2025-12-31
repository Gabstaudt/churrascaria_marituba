const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || 'Erro na requisicao');
  }
  return res.json() as Promise<T>;
}

export const api = {
  login: (username: string, password: string) =>
    request<{ access_token: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  loginWithCode: (code: string) =>
    request<{ access_token: string; user: any }>('/auth/login/code', {
      method: 'POST',
      body: JSON.stringify({ code }),
    }),
  me: (token: string) => request('/auth/me', { method: 'GET' }, token),
  getUsers: (token: string) => request('/users', { method: 'GET' }, token),
  createUser: (token: string, data: any) =>
    request('/users', { method: 'POST', body: JSON.stringify(data) }, token),
  updateUser: (token: string, id: string, data: any) =>
    request(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(data) }, token),
  deleteUser: (token: string, id: string) =>
    request(`/users/${id}`, { method: 'DELETE' }, token),
};
