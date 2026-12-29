-- Katalog besar: nominal dikelompokkan per bagian, dan kolom akun berbeda di setiap game.

alter table public.products
  add column section    text,
  add column sort_order integer not null default 0;

alter table public.products drop constraint products_game_id_name_key;
alter table public.products
  add constraint products_game_id_section_name_key unique nulls not distinct (game_id, section, name);

create index products_game_id_sort_idx on public.products (game_id, sort_order);

comment on column public.games.input_fields is
  'Daftar kolom akun: [{"name", "label", "type": "text" | "number" | "select", "options": [...]}]';

-- Produk lama diganti seluruhnya oleh seed.sql. Tidak dihapus karena bisa saja sudah dipakai order.
update public.products set is_active = false;

-- account dikirim sebagai [{"label", "value"}] sesuai urutan kolom di game
create or replace function public.get_order(p_invoice text)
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
         coalesce((
           select jsonb_agg(
             jsonb_build_object('label', f.value ->> 'label', 'value', o.account ->> (f.value ->> 'name'))
             order by f.ordinality
           )
           from jsonb_array_elements(g.input_fields) with ordinality f
           where jsonb_typeof(f.value) = 'object' and o.account ? (f.value ->> 'name')
         ), '[]'),
         o.payment_method, o.created_at
  from public.orders o
  join public.games g on g.id = o.game_id
  join public.products p on p.id = o.product_id
  where o.invoice_code = upper(trim(p_invoice));
$$;

create or replace function public.create_order(p_product_id bigint, p_account jsonb)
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
  v_field   jsonb;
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

  for v_field in select value from jsonb_array_elements(v_product.input_fields) loop
    v_value := btrim(coalesce(p_account ->> (v_field ->> 'name'), ''));
    if v_value = '' then
      raise exception 'Data akun belum lengkap.';
    end if;
    if char_length(v_value) > 50 then
      raise exception 'Data akun terlalu panjang.';
    end if;
    if v_field ->> 'type' = 'number' and v_value !~ '^[0-9]+$' then
      raise exception '% hanya boleh berisi angka.', v_field ->> 'label';
    end if;
    if v_field ->> 'type' = 'select' and not (v_field -> 'options') ? v_value then
      raise exception 'Pilihan % tidak tersedia. Muat ulang halaman.', v_field ->> 'label';
    end if;
    v_account := v_account || jsonb_build_object(v_field ->> 'name', v_value);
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
