const BASE = (import.meta.env && import.meta.env.VITE_API_URL) || '';

export class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

const wait = (ms, signal) => new Promise((resolve, reject) => {
  const t = setTimeout(resolve, ms);
  signal?.addEventListener('abort', () => { clearTimeout(t); reject(new DOMException('Aborted', 'AbortError')); }, { once: true });
});

// The API may still be starting (connecting to MongoDB) when the page first loads,
// or restarting after a code change. Reads are retried quietly for ~10 seconds
// instead of failing until the user refreshes. Writes are never retried.
const RETRY_DELAYS = [400, 800, 1200, 1600, 2000, 2400, 2400];
const RETRYABLE = new Set([0, 502, 503, 504]);

async function once(path, { method, headers, payload, signal }) {
  let res;
  try {
    res = await fetch(`${BASE}/api${path}`, { method, headers, body: payload, signal });
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    throw new ApiError(0, 'Can’t reach the server. Check that the API is running (npm run dev in /server).');
  }
  const type = res.headers.get('content-type') || '';
  const data = type.includes('application/json') ? await res.json().catch(() => null) : await res.text();
  // Our API always answers errors with JSON; a 5xx without JSON comes from the dev proxy
  // (API not up yet), so treat it as "starting".
  if (!res.ok && res.status >= 500 && !type.includes('application/json')) throw new ApiError(503, 'The server is starting up. Please wait a moment.');
  if (!res.ok) throw new ApiError(res.status, (data && data.error) || (res.status >= 502 ? 'The server is starting up. Please wait a moment.' : `Request failed (${res.status})`));
  return data;
}

export async function api(path, { method = 'GET', body, token, form, signal } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  let payload;
  if (form) payload = form;
  else if (body !== undefined) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body); }
  const req = { method, headers, payload, signal };
  const canRetry = method === 'GET' || path === '/properties/batch';
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await once(path, req);
    } catch (e) {
      if (!canRetry || !(e instanceof ApiError) || !RETRYABLE.has(e.status) || attempt >= RETRY_DELAYS.length) throw e;
      await wait(RETRY_DELAYS[attempt], signal);
    }
  }
}

export const imgUrl = (src) => (!src ? '' : /^https?:|^data:/.test(src) ? src : `${BASE}${src}`);
