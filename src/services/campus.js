import 'server-only';

export async function campusRequest(token, path, data, method = 'POST') {
  const base = process.env.SPARK_WATCH_API_BASE_URL;
  if (!base) throw new Error('Campus data is temporarily unavailable.');
  const multipart = data instanceof FormData;
  let response;
  try {
    response = await fetch(base.replace(/\/+$/, '') + path, {
      headers: {
        Authorization: 'Bearer ' + token,
        ...(data && !multipart ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(data ? { method, body: multipart ? data : JSON.stringify(data) } : {}),
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    throw new Error('Campus data is temporarily unavailable.');
  }
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) {
    const detail = result?.error?.details?.[0];
    if (detail?.row !== undefined) throw new Error('Row ' + detail.row + ': ' + detail.message);
    const error = new Error(detail?.message
      || result?.error?.message
      || 'Campus data is temporarily unavailable.');
    error.status = response.ok ? 503 : response.status;
    throw error;
  }
  return result;
}

export async function campusOptions(token, path) {
  const items = [];
  let total;
  do {
    const separator = path.includes('?') ? '&' : '?';
    const page = await campusRequest(token, path + separator + 'limit=100&offset=' + items.length);
    items.push(...page.items);
    total = page.total;
    if (page.items.length < 100) break;
  } while (items.length < total);
  return items;
}
