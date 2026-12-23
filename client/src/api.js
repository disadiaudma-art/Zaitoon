export const token = {
  get: () => localStorage.getItem('zt'),
  set: (t) => localStorage.setItem('zt', t),
  clear: () => localStorage.removeItem('zt'),
};
const apiBaseUrl = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(apiBaseUrl + '/api' + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token.get() && { Authorization: 'Bearer ' + token.get() }) },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data;
}
