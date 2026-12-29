import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

const client = url && key ? createClient(url, key) : null;

export const isConfigured = client !== null;

export function getSupabase() {
  if (!client) {
    throw new Error('Supabase belum diatur. Isi file aelstr-frontend/.env.local lalu jalankan ulang.');
  }
  return client;
}
