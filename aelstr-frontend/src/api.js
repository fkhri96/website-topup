import { getSupabase } from './lib/supabase.js';

const GENERIC_ERROR = 'Terjadi kesalahan, coba lagi.';

const GAME_COLUMNS = `
  id, slug, name, publisher, category, initials, color, input_fields, is_popular,
  products (id, name, bonus, base_price, price, discount_percent, badge)
`;

const selectGames = () =>
  getSupabase()
    .from('games')
    .select(GAME_COLUMNS)
    .order('price', { referencedTable: 'products' });

function unwrap({ data, error }) {
  if (error) {
    console.error(error);
    throw new Error(GENERIC_ERROR);
  }
  return data;
}

export const api = {
  getGames: async () =>
    unwrap(await selectGames().order('is_popular', { ascending: false }).order('name')),

  getGame: async (slug) => {
    const game = unwrap(await selectGames().eq('slug', slug).maybeSingle());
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
