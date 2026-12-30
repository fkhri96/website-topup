import { getSupabase } from './lib/supabase.js';

const GENERIC_ERROR = 'Terjadi kesalahan, coba lagi.';

const GAME_COLUMNS = 'slug, name, publisher, category, initials, color';

function unwrap({ data, error }) {
  if (error) {
    console.error(error);
    throw new Error(GENERIC_ERROR);
  }
  return data;
}

// P0001 adalah pesan yang sengaja ditulis untuk pengguna di fungsi database
function unwrapRpc(res) {
  if (res.error?.code === 'P0001') throw new Error(res.error.message);
  return unwrap(res);
}

// 42501: belum login, sesi habis, atau bukan admin
function unwrapAdmin(res) {
  if (res.error?.code === '42501') throw Object.assign(new Error('Akses admin ditolak.'), { isDenied: true });
  return unwrapRpc(res);
}

export const api = {
  // "inner" menyembunyikan game tanpa nominal aktif; satu nominal termurah cukup untuk harga "Mulai"
  getGames: async () =>
    unwrap(
      await getSupabase()
        .from('games')
        .select(`${GAME_COLUMNS}, is_popular, products!inner (price)`)
        .order('is_popular', { ascending: false })
        .order('name')
        .order('price', { referencedTable: 'products' })
        .limit(1, { referencedTable: 'products' })
    ),

  getGame: async (slug) => {
    const game = unwrap(
      await getSupabase()
        .from('games')
        .select(`${GAME_COLUMNS}, input_fields, products (id, section, name, price)`)
        .eq('slug', slug)
        .order('sort_order', { referencedTable: 'products' })
        .maybeSingle()
    );
    if (!game) throw new Error('Game tidak ditemukan.');
    return game;
  },

  createOrder: async (productId, account) => {
    const res = await getSupabase()
      .rpc('create_order', { p_product_id: productId, p_account: account })
      .single();
    return unwrapRpc(res);
  },

  getOrder: async (invoice) => {
    const order = unwrap(
      await getSupabase().rpc('get_order', { p_invoice: invoice }).maybeSingle()
    );
    if (!order) throw new Error('Kode invoice tidak ditemukan. Periksa kembali kodenya.');
    return order;
  },

  // Pesanan milik akun yang sedang login
  getMyOrders: async () => unwrap(await getSupabase().rpc('my_orders')),

  isAdmin: async () => unwrap(await getSupabase().rpc('is_admin')),

  getAdminOrders: async (status, search) =>
    unwrapAdmin(await getSupabase().rpc('admin_orders', { p_status: status, p_search: search })),

  getAdminSummary: async () => unwrapAdmin(await getSupabase().rpc('admin_summary')),

  // from adalah status yang sedang terlihat di layar, supaya perubahan yang baru terjadi tidak tertimpa
  setOrderStatus: async (invoice, from, to) =>
    unwrapAdmin(await getSupabase().rpc('admin_set_status', { p_invoice: invoice, p_from: from, p_to: to })),
};

export const rupiah = (n) => 'Rp' + Number(n).toLocaleString('id-ID');
