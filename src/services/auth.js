import 'server-only';

export const SESSION_COOKIE = 'spark_watch_session';

async function authRequest(path, options) {
  const baseUrl = process.env.SPARK_WATCH_API_BASE_URL;
  if (!baseUrl) throw new Error('Spark Watch API URL is missing.');

  return fetch(`${baseUrl.replace(/\/+$/, '')}/auth/${path}`, {
    ...options,
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  });
}

export function login(email, password) {
  return authRequest('login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
}

export async function currentUser(token) {
  const response = await authRequest('me', {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error('Could not load Spark Watch account.');
  return response.json();
}
