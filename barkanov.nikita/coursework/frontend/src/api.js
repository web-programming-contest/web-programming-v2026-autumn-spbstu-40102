const API_URL = 'http://localhost:8080';

export function getToken() {
  return localStorage.getItem('gadget_hub_token');
}

// Обёртка над fetch: добавляет токен и обрабатывает ошибки сервера
export async function api(path, options = {}) {
  const token = getToken();
  const res = await fetch(API_URL + path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? {Authorization: `Bearer ${token}`} : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error((data && data.error) || 'Ошибка сервера');
  }
  return data;
}
