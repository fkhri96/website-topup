-- Riwayat pesanan untuk pembeli yang login.

-- Terisi sendiri saat create_order dipanggil dengan sesi login, dan kosong untuk pembeli tanpa akun.
-- Pesanannya tetap ada kalau akunnya dihapus.
alter table public.orders
  add column user_id uuid default auth.uid() references auth.users (id) on delete set null;

create index orders_user_id_idx on public.orders (user_id, created_at desc);

-- Hanya pesanan milik akun yang sedang login. Akunnya dibaca dari sesi, bukan dari parameter,
-- jadi tidak bisa diisi dengan akun orang lain.
create function public.my_orders()
returns table (
  invoice_code   text,
  status         text,
  price          integer,
  unique_code    smallint,
  game           text,
  product        text,
  account        jsonb,
  payment_method text,
  created_at     timestamptz,
  expires_at     timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select d.*
  from (
    select o.invoice_code
    from public.orders o
    where o.user_id = (select auth.uid())
    order by o.created_at desc
    limit 50
  ) mine
  cross join lateral public.get_order(mine.invoice_code) d
  order by d.created_at desc;
$$;

revoke execute on function public.my_orders() from public, anon;
grant execute on function public.my_orders() to authenticated;
