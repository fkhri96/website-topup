-- Deteksi bayar tanpa payment gateway: setiap pesanan diberi nominal unik, lalu notifikasi
-- uang masuk dari HP pemilik toko dicocokkan dengan nominal itu.

alter table public.orders
  add column unique_code smallint not null default 0 check (unique_code between 0 and 200),
  add column total       integer generated always as (price + unique_code) stored,
  add column paid_at     timestamptz,
  add column paid_via    text;

create index orders_total_idx on public.orders (total, created_at);

comment on column public.orders.unique_code is
  'Rupiah tambahan supaya total setiap pesanan berbeda. 0 berarti harus dicek manual.';

-- API key milik HP penerus notifikasi. Yang disimpan hanya hash-nya, used_at adalah laporan terakhirnya.
create table public.payment_key (
  only_row   boolean primary key default true check (only_row),
  key_hash   bytea not null,
  created_at timestamptz not null default now(),
  used_at    timestamptz
);

-- Catatan notifikasi yang diterima, untuk mengecek pembayaran yang tidak cocok
create table public.payment_notices (
  id         bigint generated always as identity primary key,
  source     text not null,
  message    text not null,
  amount     integer,
  -- paid: pesanan jadi lunas, duplicate: pesanannya sudah lunas,
  -- unmatched: tidak ada pesanan yang pas, unreadable: bukan uang masuk atau nominalnya tidak jelas
  result     text not null check (result in ('paid', 'duplicate', 'unmatched', 'unreadable')),
  order_id   bigint references public.orders (id) on delete set null,
  created_at timestamptz not null default now()
);

create index payment_notices_order_id_idx on public.payment_notices (order_id);
create index payment_notices_created_at_idx on public.payment_notices (created_at);

alter table public.payment_key enable row level security;
alter table public.payment_notices enable row level security;
revoke all on public.payment_key, public.payment_notices from anon, authenticated;

-- Dijalankan pemilik toko di SQL Editor. Kuncinya hanya terlihat sekali, dan kunci lama langsung mati.
create function public.create_payment_key()
returns text
language plpgsql
set search_path = ''
as $$
declare
  v_key text := 'aelstr_' || replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
begin
  insert into public.payment_key (key_hash)
  values (sha256(convert_to(v_key, 'UTF8')))
  on conflict (only_row) do update
    set key_hash = excluded.key_hash, created_at = now(), used_at = null;
  return v_key;
end;
$$;

revoke execute on function public.create_payment_key() from public, anon, authenticated;

drop function public.create_order(bigint, jsonb);
drop function public.get_order(text);

-- price adalah total yang harus dibayar, sudah termasuk unique_code.
create function public.get_order(p_invoice text)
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
  select o.invoice_code, o.status, o.total, o.unique_code, g.name, p.name,
         coalesce((
           select jsonb_agg(
             jsonb_build_object('label', f.value ->> 'label', 'value', o.account ->> (f.value ->> 'name'))
             order by f.ordinality
           )
           from jsonb_array_elements(g.input_fields) with ordinality f
           where jsonb_typeof(f.value) = 'object' and o.account ? (f.value ->> 'name')
         ), '[]'),
         o.payment_method, o.created_at, o.created_at + interval '24 hours'
  from public.orders o
  join public.games g on g.id = o.game_id
  join public.products p on p.id = o.product_id
  where o.invoice_code = upper(trim(p_invoice));
$$;

create function public.create_order(p_product_id bigint, p_account jsonb)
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
  v_code    integer;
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

  -- Bergiliran, supaya dua pesanan bersamaan tidak mendapat total yang sama
  perform pg_advisory_xact_lock(20261231);

  -- Total dikunci 48 jam, dua kali batas bayar, supaya pembayaran yang telat tidak jatuh ke pesanan lain
  select n into v_code
  from generate_series(1, 200) n
  where not exists (
    select 1 from public.orders o
    where o.total = v_product.price + n and o.created_at > now() - interval '48 hours'
  )
  order by random()
  limit 1;

  -- Kalau semua kode terpakai, pesanan tetap dibuat tanpa kode dan dicek manual
  insert into public.orders (invoice_code, game_id, product_id, account, price, unique_code)
  values (v_invoice, v_product.game_id, v_product.id, v_account, v_product.price, coalesce(v_code, 0));

  return query select * from public.get_order(v_invoice);
end;
$$;

-- Dipanggil HP pemilik toko setiap ada notifikasi dari DANA, GoPay, atau SeaBank.
-- Isinya teks biasa: baris pertama nama paket aplikasi, sisanya judul dan isi notifikasi.
-- Kalau ada keraguan, pesanan dibiarkan pending untuk dicek manual.
create function public.receive_payment(text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_key     text := nullif(current_setting('request.headers', true), '')::json ->> 'x-payment-key';
  v_package text := btrim(split_part($1, E'\n', 1), E' \r\t');
  v_message text := left(btrim(substr($1, strpos($1, E'\n') + 1), E' \r\n\t'), 1000);
  v_source  text;
  v_amounts integer[];
  v_amount  integer;
  v_count   integer;
  v_id      bigint;
  v_invoice text;
  v_status  text;
  v_code    smallint;
  v_result  text;
  v_reply   text;
begin
  update public.payment_key
  set used_at = now()
  where key_hash = sha256(convert_to(coalesce(v_key, ''), 'UTF8'));

  if not found then
    raise exception 'Kunci salah.' using errcode = 'insufficient_privilege';
  end if;

  -- Aplikasi lain ditolak. Tanpa ini, chat WhatsApp berisi "uang masuk Rp..." bisa dianggap pembayaran.
  v_source := case
    when v_package = 'id.dana' then 'DANA'
    when v_package in ('com.gojek.gopay', 'com.gojek.app', 'com.gojek.gopaymerchant') then 'GoPay'
    when v_package = 'id.co.bankbkemobile.digitalbank' then 'SeaBank'
  end;

  if v_source is null then
    return 'Diabaikan: ' || left(v_package, 100) || ' bukan aplikasi pembayaran.';
  end if;

  delete from public.payment_notices where created_at < now() - interval '30 days';

  -- Desimal dua angka di belakang (",00") dibuang, lalu titik dan koma pemisah ribuan
  select array_agg(distinct a.amount::integer) into v_amounts
  from (
    select regexp_replace(regexp_replace(m[1], '[.,]([0-9]{2})?$', ''), '[.,]', '', 'g') as amount
    from regexp_matches(v_message, '\m(?:rp|idr)\.?[\s\u00a0]*([0-9][0-9.,]*)', 'gi') m
  ) a
  where char_length(a.amount) between 1 and 9;

  -- Nama dan pesan pengirim ikut tampil di notifikasi. Lebih dari satu nominal berarti
  -- salah satunya bisa saja diketik pengirim, jadi tidak dipercaya.
  if cardinality(v_amounts) = 1
     and v_message ~* '\m(masuk|terima|diterima|menerima|dapat|received)\M'
     and v_message !~* '(minta|tagihan|request|gagal|batal|menunggu|refund|dikembalikan|cashback|promo)'
     and v_message !~* '\m(mengirim|dikirim|kirim|transfer|pembayaran|bayar) ke\M(?!\s+(kamu|anda|saldo)\M)'
  then
    v_amount := v_amounts[1];
  end if;

  if v_amount is null and v_message ~* '\m(otp|pin|kode verifikasi|verification code)\M' then
    return 'Diabaikan: berisi kode rahasia, tidak disimpan.';
  elsif v_amount is null then
    v_result := 'unreadable';
    v_reply := 'Tidak terbaca sebagai uang masuk. Cek manual di ' || v_source || '.';
  else
    perform pg_advisory_xact_lock(20261231);

    select count(*) into v_count
    from public.orders o
    where o.total = v_amount and o.created_at > now() - interval '48 hours';

    select o.id, o.invoice_code, o.status, o.unique_code into v_id, v_invoice, v_status, v_code
    from public.orders o
    where o.total = v_amount and o.created_at > now() - interval '48 hours'
    limit 1;

    if v_count = 1 and v_code > 0 and v_status = 'pending' then
      v_result := 'paid';
      update public.orders set status = 'paid', paid_at = now(), paid_via = v_source where id = v_id;

      select 'LUNAS ' || g.invoice_code || E'\n' || g.game || ', ' || g.product || coalesce(E'\n' || (
               select string_agg((f.value ->> 'label') || ': ' || (f.value ->> 'value'), E'\n' order by f.ordinality)
               from jsonb_array_elements(g.account) with ordinality f
             ), '')
      into v_reply
      from public.get_order(v_invoice) g;
    elsif v_count = 1 and v_status in ('paid', 'success') then
      v_result := 'duplicate';
      v_reply := 'Pesanan ' || v_invoice || ' sudah lunas sebelumnya.';
    else
      v_result := 'unmatched';
      v_reply := 'Rp' || v_amount || ' masuk di ' || v_source || ', tapi tidak cocok dengan pesanan. Cek manual.';
    end if;
  end if;

  insert into public.payment_notices (source, message, amount, result, order_id)
  values (v_source, v_message, v_amount, v_result,
          case when v_result in ('paid', 'duplicate') then v_id end);

  return v_reply;
end;
$$;

revoke execute on function public.get_order(text) from public;
revoke execute on function public.create_order(bigint, jsonb) from public;
revoke execute on function public.receive_payment(text) from public, authenticated;
grant execute on function public.get_order(text) to anon, authenticated;
grant execute on function public.create_order(bigint, jsonb) to anon, authenticated;
grant execute on function public.receive_payment(text) to anon;
