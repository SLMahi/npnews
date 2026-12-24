export const API = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
export const CONTACT = import.meta.env.VITE_CONTACT_EMAIL || 'contact@example.com';

export async function api(path) {
  const res = await fetch(API + path);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

export async function postJSON(path, body) {
  const res = await fetch(API + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

// Images stored on the API come back as /api/media/:id
export const mediaUrl = (src) => (src && src.startsWith('/api/') ? API + src : src || '');
