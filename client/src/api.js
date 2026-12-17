const BASE = import.meta.env.VITE_API_URL || '/api';

function userId() {
  let id = localStorage.getItem('ll_uid');
  if (!id) { id = crypto.randomUUID(); localStorage.setItem('ll_uid', id); }
  return id;
}

async function call(path, opts = {}) {
  const res = await fetch(BASE + path, { ...opts, headers: { 'x-user-id': userId(), ...(opts.headers || {}) } });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed. Try again.');
  return data;
}

// Phone photos are large; shrink to 1600px JPEG before upload.
export async function shrink(file, max = 1600) {
  const bmp = await createImageBitmap(file);
  const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85));
}

export const analyze = (blob, concerns, price) => {
  const f = new FormData();
  f.append('image', blob, 'label.jpg'); f.append('concerns', concerns); f.append('price', price);
  return call('/scans/analyze', { method: 'POST', body: f });
};
export const listScans = () => call('/scans');
export const removeScan = (id) => call(`/scans/${id}`, { method: 'DELETE' });
export const compare = (a, b) =>
  call('/scans/compare', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ a, b }) });
