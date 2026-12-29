-- Aman dijalankan ulang: data yang sudah ada diperbarui, order tidak tersentuh.

insert into public.games (slug, name, publisher, category, initials, color, input_fields, is_popular)
values
  ('mobile-legends', 'Mobile Legends: Bang Bang', 'Moonton', 'MOBA', 'MLBB', '#1D2F7A', '["player_id", "zone_id"]', true),
  ('free-fire', 'Free Fire', 'Garena', 'Battle Royale', 'FF', '#B3261E', '["player_id"]', true),
  ('pubg-mobile', 'PUBG Mobile', 'Tencent', 'Battle Royale', 'PUBG', '#C27B1A', '["player_id"]', false),
  ('roblox', 'Roblox', 'Roblox Corporation', 'Open World', 'RBX', '#2E2E38', '["player_id"]', true),
  ('genshin-impact', 'Genshin Impact', 'HoYoverse', 'Open World', 'GI', '#4B6FB8', '["player_id", "server"]', false),
  ('valorant', 'VALORANT', 'Riot Games', 'Tactical FPS', 'VAL', '#D0354A', '["riot_id"]', false)
on conflict (slug) do update set
  name         = excluded.name,
  publisher    = excluded.publisher,
  category     = excluded.category,
  initials     = excluded.initials,
  color        = excluded.color,
  input_fields = excluded.input_fields,
  is_popular   = excluded.is_popular;

insert into public.products (game_id, name, bonus, base_price, price, discount_percent, badge)
select g.id, v.name, v.bonus, v.base_price, v.price, v.discount_percent, v.badge
from (values
  ('mobile-legends', 'Weekly Diamond Pass', null, 30000, 27500, 8, 'Terlaris'),
  ('mobile-legends', '5 Diamonds', null, 1891, 1706, 10, null),
  ('mobile-legends', '12 Diamonds', '11 + 1 Bonus', 4000, 3500, 12, null),
  ('mobile-legends', '59 Diamonds', '53 + 6 Bonus', 14000, 13000, 7, null),
  ('mobile-legends', '86 Diamonds', '78 + 8 Bonus', 20000, 19000, 5, 'Hemat'),
  ('mobile-legends', '172 Diamonds', '156 + 16 Bonus', 40000, 37500, 6, null),
  ('free-fire', '70 Diamonds', null, 11000, 10000, 9, 'Terlaris'),
  ('free-fire', '140 Diamonds', '+14 Bonus', 21000, 19500, 7, null),
  ('free-fire', '355 Diamonds', '+35 Bonus', 52000, 49000, 6, 'Hemat'),
  ('pubg-mobile', '60 UC', null, 16000, 15000, 6, null),
  ('pubg-mobile', '325 UC', '+25 Bonus', 77000, 75000, 3, 'Terlaris'),
  ('pubg-mobile', '660 UC', '+60 Bonus', 152000, 148000, 3, null),
  ('roblox', '400 Robux', null, 6500, 6000, 8, 'Terlaris'),
  ('roblox', '800 Robux', null, 13000, 12000, 8, null),
  ('roblox', '1700 Robux', null, 27000, 25000, 7, null),
  ('genshin-impact', '60 Genesis Crystal', null, 16000, 15000, 6, null),
  ('genshin-impact', '300 + 30 Genesis Crystal', '+30 Bonus', 79000, 76000, 4, 'Hemat'),
  ('valorant', '475 VP', null, 60000, 55000, 8, null),
  ('valorant', '1000 VP', null, 115000, 108000, 6, 'Terlaris')
) as v (slug, name, bonus, base_price, price, discount_percent, badge)
join public.games g on g.slug = v.slug
on conflict (game_id, name) do update set
  bonus            = excluded.bonus,
  base_price       = excluded.base_price,
  price            = excluded.price,
  discount_percent = excluded.discount_percent,
  badge            = excluded.badge;
