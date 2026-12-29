create table public.games (
  id           bigint generated always as identity primary key,
  slug         text not null unique,
  name         text not null,
  publisher    text not null,
  category     text not null,
  initials     text not null check (char_length(initials) <= 4),
  color        text not null check (color ~ '^#[0-9A-Fa-f]{6}$'),
  input_fields jsonb not null check (jsonb_typeof(input_fields) = 'array'),
  is_popular   boolean not null default false,
  created_at   timestamptz not null default now()
);

create table public.products (
  id               bigint generated always as identity primary key,
  game_id          bigint not null references public.games (id) on delete restrict,
  name             text not null,
  bonus            text,
  base_price       integer not null check (base_price > 0),
  price            integer not null check (price > 0),
  discount_percent smallint not null default 0 check (discount_percent between 0 and 100),
  badge            text,
  is_active        boolean not null default true,
  created_at       timestamptz not null default now(),
  unique (game_id, name)
);

-- "restrict" supaya riwayat order tidak ikut terhapus saat game atau produk dihapus.
-- Untuk berhenti menjual produk, ubah is_active menjadi false.
create table public.orders (
  id             bigint generated always as identity primary key,
  invoice_code   text not null unique,
  game_id        bigint not null references public.games (id) on delete restrict,
  product_id     bigint not null references public.products (id) on delete restrict,
  account        jsonb not null check (jsonb_typeof(account) = 'object'),
  price          integer not null check (price > 0),
  payment_method text not null default 'qris',
  -- pending: menunggu pembayaran, paid: uang sudah masuk, success: top up sudah terkirim
  status         text not null default 'pending'
                 check (status in ('pending', 'paid', 'success', 'failed')),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index orders_product_id_idx on public.orders (product_id);
create index orders_game_id_idx on public.orders (game_id);
create index orders_status_idx on public.orders (status, created_at);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

alter table public.games enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;

create policy "Katalog game bisa dibaca semua orang"
  on public.games for select to anon, authenticated using (true);

create policy "Produk aktif bisa dibaca semua orang"
  on public.products for select to anon, authenticated using (is_active);

-- Tabel orders sengaja tanpa policy: website hanya bisa lewat create_order dan get_order di bawah.
revoke all on public.games, public.products, public.orders from anon, authenticated;
grant select on public.games, public.products to anon, authenticated;

-- Cek transaksi: hanya mengembalikan satu order dengan kode invoice yang persis sama.
create function public.get_order(p_invoice text)
returns table (
  invoice_code   text,
  status         text,
  price          integer,
  game           text,
  product        text,
  account        jsonb,
  payment_method text,
  created_at     timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select o.invoice_code, o.status, o.price, g.name, p.name,
         o.account, o.payment_method, o.created_at
  from public.orders o
  join public.games g on g.id = o.game_id
  join public.products p on p.id = o.product_id
  where o.invoice_code = upper(trim(p_invoice));
$$;

-- Harga dan status ditentukan di sini, jadi tidak bisa diubah dari browser.
create function public.create_order(p_product_id bigint, p_account jsonb)
returns table (
  invoice_code   text,
  status         text,
  price          integer,
  game           text,
  product        text,
  account        jsonb,
  payment_method text,
  created_at     timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  -- 32 huruf dan angka, tanpa I, O, 0, dan 1 yang mudah tertukar
  c_chars   constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_product record;
  v_field   text;
  v_value   text;
  v_account jsonb := '{}';
  v_random  bytea := decode(replace(gen_random_uuid()::text, '-', ''), 'hex');
  v_invoice text := 'AEL-';
  v_byte    integer;
begin
  select p.id, p.game_id, p.price, g.input_fields
  into v_product
  from public.products p
  join public.games g on g.id = p.game_id
  where p.id = p_product_id and p.is_active;

  if not found then
    raise exception 'Nominal ini sudah tidak tersedia. Muat ulang halaman.';
  end if;

  for v_field in select jsonb_array_elements_text(v_product.input_fields) loop
    v_value := btrim(coalesce(p_account ->> v_field, ''));
    if v_value = '' then
      raise exception 'Data akun belum lengkap.';
    end if;
    if char_length(v_value) > 50 then
      raise exception 'Data akun terlalu panjang.';
    end if;
    v_account := v_account || jsonb_build_object(v_field, v_value);
  end loop;

  -- Byte 6 dan 8 dilewati karena sebagian isinya tetap di setiap UUID
  foreach v_byte in array array[0, 1, 2, 3, 4, 5, 10, 11] loop
    v_invoice := v_invoice || substr(c_chars, get_byte(v_random, v_byte) % 32 + 1, 1);
  end loop;

  insert into public.orders (invoice_code, game_id, product_id, account, price)
  values (v_invoice, v_product.game_id, v_product.id, v_account, v_product.price);

  return query select * from public.get_order(v_invoice);
end;
$$;

revoke execute on function public.get_order(text) from public;
revoke execute on function public.create_order(bigint, jsonb) from public;
grant execute on function public.get_order(text) to anon, authenticated;
grant execute on function public.create_order(bigint, jsonb) to anon, authenticated;
