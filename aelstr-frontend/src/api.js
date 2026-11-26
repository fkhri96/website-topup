const BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    ...options,
  });

  const body = await res.json().catch(() => ({}));

  if (!res.ok) {
    const firstError = body.errors
      ? Object.values(body.errors)[0][0]
      : body.message;
    throw new Error(firstError || 'Terjadi kesalahan, coba lagi.');
  }

  return body;
}

export const api = {
  getGames: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/games${qs ? `?${qs}` : ''}`);
  },
  getGame: (slug) => request(`/games/${slug}`),
  createOrder: (payload) =>
    request('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  getOrder: (invoice) => request(`/orders/${encodeURIComponent(invoice)}`),
  createPayment: (invoice) =>
    request(`/orders/${encodeURIComponent(invoice)}/pay`, { method: 'POST' }),
};

export const rupiah = (n) => 'Rp' + Number(n).toLocaleString('id-ID');