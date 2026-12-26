const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export async function api(path: string, method = 'GET', body?: object) {
  const token = localStorage.getItem('token');
  const response = await fetch(BASE + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = response.status === 204 ? null : await response.json();
  if (!response.ok) {
    throw new Error([data.message].flat().join(', '));
  }
  return data;
}