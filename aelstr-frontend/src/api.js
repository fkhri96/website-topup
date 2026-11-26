const BASE = '/api';
const TOKEN_KEY = 'aelstr_token';

async function request(path, options = {}) {
  const token = localStorage.getItem(TOKEN_KEY);

  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const body = await res.json().catch(() => ({}));

  if (!res.ok) {
    const firstError = body.errors
      ? Object.values(body.errors)[0][0]
      : body.message;
    const err = new Error(firstError || 'Terjadi kesalahan, coba lagi.');
    err.status = res.status;
    err.body = body;
    throw err;
  }

  return body;
}

const post = (path, payload) =>
  request(path, { method: 'POST', body: JSON.stringify(payload ?? {}) });

export const api = {
  getGames: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/games${qs ? `?${qs}` : ''}`);
  },
  getGame: (slug) => request(`/games/${slug}`),
  createOrder: (payload) => post('/orders', payload),
  getOrder: (invoice) => request(`/orders/${encodeURIComponent(invoice)}`),
  createPayment: (invoice) =>
    request(`/orders/${encodeURIComponent(invoice)}/pay`, { method: 'POST' }),

  register: (payload) => post('/auth/register', payload),
  login: (payload) => post('/auth/login', payload),
  verifyOtp: (payload) => post('/auth/verify-otp', payload),
  resendOtp: (email) => post('/auth/resend-otp', { email }),
  logout: () => post('/auth/logout'),
  me: () => request('/auth/me'),
};

export const rupiah = (n) => 'Rp' + Number(n).toLocaleString('id-ID');
export const TOKEN_STORAGE_KEY = TOKEN_KEY;