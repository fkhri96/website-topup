-- Halaman kelola pesanan untuk pemilik toko. Izin diperiksa di setiap fungsi di sini,
-- jadi menebak alamat halamannya tidak memberi akses apa pun.

create table public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

-- Dijalankan pemilik toko di SQL Editor
create function public.add_admin(p_email text)
returns text
language plpgsql
set search_path = ''
as $$
declare
  v_id uuid;
begin
  -- Email yang belum diverifikasi bisa saja didaftarkan orang lain
  select u.id into v_id
  from auth.users u
  where lower(u.email) = lower(btrim(p_email)) and u.email_confirmed_at is not null;

  if v_id is null then
    raise exception 'Belum ada akun terverifikasi dengan email itu. Daftar dulu di website.';
  end if;

  insert into public.admins (user_id) values (v_id) on conflict do nothing;
  return btrim(p_email) || ' sekarang admin.';
end;
$$;

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

create function public.assert_admin()
returns void
language plpgsql
stable
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Halaman ini khusus pemilik toko.' using errcode = 'insufficient_privilege';
  end if;
end;
$$;

-- Pesanan lunas diurutkan dari yang paling lama menunggu, status lain dari yang terbaru.
create function public.admin_orders(p_status text, p_search text default '')
returns table (
  invoice_code text,
  status       text,
  total        integer,
  game         text,
  product      text,
  account      jsonb,
  created_at   timestamptz,
  expires_at   timestamptz,
  paid_at      timestamptz,
  paid_via     text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_search text := upper(btrim(coalesce(p_search, '')));
begin
  perform public.assert_admin();

  return query
  select d.invoice_code, d.status, d.price, d.game, d.product, d.account,
         d.created_at, d.expires_at, o.paid_at, o.paid_via
  from (
    select o.invoice_code, o.paid_at, o.paid_via, o.created_at
    from public.orders o
    where case
      -- Pencarian melihat semua status, supaya pesanan tetap ketemu dari tab mana pun
      when v_search = '' then o.status = p_status
      else strpos(o.invoice_code, v_search) > 0
        or o.total::text = regexp_replace(v_search, '^RP\s*|\.', '', 'g')
        or exists (select 1 from jsonb_each_text(o.account) a where strpos(upper(a.value), v_search) > 0)
    end
    order by case when v_search = '' and p_status = 'paid' then o.paid_at end, o.created_at desc
    limit 50
  ) o
  cross join lateral public.get_order(o.invoice_code) d
  order by case when v_search = '' and p_status = 'paid' then o.paid_at end, o.created_at desc;
end;
$$;

-- Angka untuk tab, laporan terakhir dari HP, dan uang masuk yang tidak cocok dengan pesanan
create function public.admin_summary()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.assert_admin();

  return jsonb_build_object(
    'paid', (select count(*) from public.orders where status = 'paid'),
    'phone_at', (select used_at from public.payment_key),
    'notices', (
      select coalesce(jsonb_agg(to_jsonb(n) order by n.created_at desc), '[]')
      from (
        select p.id, p.source, p.message, p.amount, p.result, p.created_at, o.invoice_code
        from public.payment_notices p
        left join public.orders o on o.id = p.order_id
        -- "unreadable" tanpa nominal rupiah bukan soal uang, misalnya info aplikasi
        where p.result in ('unmatched', 'duplicate')
           or (p.result = 'unreadable' and p.message ~* '\m(rp|idr)')
        order by p.created_at desc
        limit 30
      ) n
    )
  );
end;
$$;

-- p_from adalah status yang sedang dilihat admin. Kalau statusnya sudah berubah,
-- misalnya pembayaran baru saja terdeteksi, perubahan ini ditolak.
create function public.admin_set_status(p_invoice text, p_from text, p_to text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order record;
begin
  perform public.assert_admin();

  select o.id, o.status, o.paid_at, o.paid_via into v_order
  from public.orders o
  where o.invoice_code = p_invoice
  for update;

  if not found then
    raise exception 'Pesanan tidak ditemukan.';
  end if;
  if v_order.status <> p_from then
    raise exception 'Status pesanan ini baru saja berubah. Daftar sudah dimuat ulang.';
  end if;

  if not coalesce(case p_from || ' ke ' || p_to
    when 'pending ke paid' then true
    when 'pending ke failed' then true
    when 'paid ke success' then true
    when 'paid ke failed' then true
    when 'success ke paid' then true
    -- Pembayaran yang terdeteksi sendiri tidak bisa dianggap belum dibayar
    when 'paid ke pending' then v_order.paid_via = 'Manual'
    -- Pesanan batal kembali ke status sebelum dibatalkan
    when 'failed ke paid' then v_order.paid_at is not null
    when 'failed ke pending' then v_order.paid_at is null
  end, false) then
    raise exception 'Status pesanan tidak bisa diubah seperti itu.';
  end if;

  update public.orders
  set status   = p_to,
      paid_at  = case p_from || ' ke ' || p_to
                   when 'pending ke paid' then now()
                   when 'paid ke pending' then null
                   else paid_at
                 end,
      paid_via = case p_from || ' ke ' || p_to
                   when 'pending ke paid' then 'Manual'
                   when 'paid ke pending' then null
                   else paid_via
                 end
  where id = v_order.id;
end;
$$;

revoke execute on function public.add_admin(text) from public, anon, authenticated;
revoke execute on function public.assert_admin() from public, anon, authenticated;
revoke execute on function public.is_admin() from public, anon;
revoke execute on function public.admin_orders(text, text) from public, anon;
revoke execute on function public.admin_summary() from public, anon;
revoke execute on function public.admin_set_status(text, text, text) from public, anon;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.admin_orders(text, text) to authenticated;
grant execute on function public.admin_summary() to authenticated;
grant execute on function public.admin_set_status(text, text, text) to authenticated;
