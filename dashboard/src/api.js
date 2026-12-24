export const API = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
export const READER = (import.meta.env.VITE_READER_URL || '').replace(/\/$/, '');
export const ROLE = import.meta.env.VITE_ROLE === 'admin' ? 'admin' : 'writer';
export const tokenKey = `np_${ROLE}_token`;
export const getToken = () => localStorage.getItem(tokenKey);

export async function api(path, { method = 'GET', body } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(API + path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token) {
      localStorage.removeItem(tokenKey);
      window.dispatchEvent(new Event('np-logout'));
    }
    throw new Error(data.message || 'Request failed');
  }
  return data;
}

export const mediaUrl = (src) => (src && src.startsWith('/api/') ? API + src : src || '');

// Resize in the browser (max 1600px, JPEG) so uploads stay small.
function resizeToDataUrl(file, max = 1600, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff'; // avoid black background for transparent PNGs
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => reject(new Error('Could not read this image'));
    img.src = url;
  });
}

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read this file'));
    reader.readAsDataURL(file);
  });
}

const MAX_GIF_BYTES = 2.5 * 1024 * 1024;

export async function uploadImage(file) {
  let data;
  const isGif = file.type === 'image/gif' || /\.gif$/i.test(file.name);
  if (isGif) {
    // GIFs are sent unchanged so the animation is kept (resizing would keep only one frame).
    if (file.size > MAX_GIF_BYTES) {
      throw new Error('This GIF is larger than 2.5 MB. Compress it first (for example at ezgif.com) and upload again.');
    }
    data = await readAsDataUrl(file);
  } else {
    data = await resizeToDataUrl(file);
  }
  const res = await api('/api/media', { method: 'POST', body: { data } });
  return res.url;
}
