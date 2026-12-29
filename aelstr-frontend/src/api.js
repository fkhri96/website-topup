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
    // P0001 adalah pesan yang sengaja ditulis untuk pembeli di fungsi create_order
    if (res.error?.code === 'P0001') throw new Error(res.error.message);
    return unwrap(res);
  },

  getOrder: async (invoice) => {
    const order = unwrap(
      await getSupabase().rpc('get_order', { p_invoice: invoice }).maybeSingle()
    );
    if (!order) throw new Error('Kode invoice tidak ditemukan. Periksa kembali kodenya.');
    return order;
  },
};

export const rupiah = (n) => 'Rp' + Number(n).toLocaleString('id-ID');
