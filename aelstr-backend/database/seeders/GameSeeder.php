<?php

namespace Database\Seeders;

use App\Models\Game;
use App\Models\Product;
use Illuminate\Database\Seeder;

class GameSeeder extends Seeder
{
    public function run(): void
    {
        $catalog = [
            [
                'game' => [
                    'slug' => 'mobile-legends', 'name' => 'Mobile Legends: Bang Bang',
                    'publisher' => 'Moonton', 'category' => 'MOBA', 'initials' => 'MLBB',
                    'color' => '#1D2F7A', 'input_fields' => ['player_id', 'zone_id'], 'is_popular' => true,
                ],
                'products' => [
                    ['name' => 'Weekly Diamond Pass', 'bonus' => null, 'base_price' => 30000, 'price' => 27500, 'discount_percent' => 8, 'badge' => 'Terlaris'],
                    ['name' => '5 Diamonds', 'bonus' => null, 'base_price' => 1891, 'price' => 1706, 'discount_percent' => 10],
                    ['name' => '12 Diamonds', 'bonus' => '11 + 1 Bonus', 'base_price' => 4000, 'price' => 3500, 'discount_percent' => 12],
                    ['name' => '59 Diamonds', 'bonus' => '53 + 6 Bonus', 'base_price' => 14000, 'price' => 13000, 'discount_percent' => 7],
                    ['name' => '86 Diamonds', 'bonus' => '78 + 8 Bonus', 'base_price' => 20000, 'price' => 19000, 'discount_percent' => 5, 'badge' => 'Hemat'],
                    ['name' => '172 Diamonds', 'bonus' => '156 + 16 Bonus', 'base_price' => 40000, 'price' => 37500, 'discount_percent' => 6],
                ],
            ],
            [
                'game' => [
                    'slug' => 'free-fire', 'name' => 'Free Fire', 'publisher' => 'Garena',
                    'category' => 'Battle Royale', 'initials' => 'FF', 'color' => '#B3261E',
                    'input_fields' => ['player_id'], 'is_popular' => true,
                ],
                'products' => [
                    ['name' => '70 Diamonds', 'bonus' => null, 'base_price' => 11000, 'price' => 10000, 'discount_percent' => 9, 'badge' => 'Terlaris'],
                    ['name' => '140 Diamonds', 'bonus' => '+14 Bonus', 'base_price' => 21000, 'price' => 19500, 'discount_percent' => 7],
                    ['name' => '355 Diamonds', 'bonus' => '+35 Bonus', 'base_price' => 52000, 'price' => 49000, 'discount_percent' => 6, 'badge' => 'Hemat'],
                ],
            ],
            [
                'game' => [
                    'slug' => 'pubg-mobile', 'name' => 'PUBG Mobile', 'publisher' => 'Tencent',
                    'category' => 'Battle Royale', 'initials' => 'PUBG', 'color' => '#C27B1A',
                    'input_fields' => ['player_id'], 'is_popular' => false,
                ],
                'products' => [
                    ['name' => '60 UC', 'bonus' => null, 'base_price' => 16000, 'price' => 15000, 'discount_percent' => 6],
                    ['name' => '325 UC', 'bonus' => '+25 Bonus', 'base_price' => 77000, 'price' => 75000, 'discount_percent' => 3, 'badge' => 'Terlaris'],
                    ['name' => '660 UC', 'bonus' => '+60 Bonus', 'base_price' => 152000, 'price' => 148000, 'discount_percent' => 3],
                ],
            ],
            [
                'game' => [
                    'slug' => 'roblox', 'name' => 'Roblox', 'publisher' => 'Roblox Corporation',
                    'category' => 'Open World', 'initials' => 'RBX', 'color' => '#2E2E38',
                    'input_fields' => ['player_id'], 'is_popular' => true,
                ],
                'products' => [
                    ['name' => '400 Robux', 'bonus' => null, 'base_price' => 6500, 'price' => 6000, 'discount_percent' => 8, 'badge' => 'Terlaris'],
                    ['name' => '800 Robux', 'bonus' => null, 'base_price' => 13000, 'price' => 12000, 'discount_percent' => 8],
                    ['name' => '1700 Robux', 'bonus' => null, 'base_price' => 27000, 'price' => 25000, 'discount_percent' => 7],
                ],
            ],
            [
                'game' => [
                    'slug' => 'genshin-impact', 'name' => 'Genshin Impact', 'publisher' => 'HoYoverse',
                    'category' => 'Open World', 'initials' => 'GI', 'color' => '#4B6FB8',
                    'input_fields' => ['player_id', 'server'], 'is_popular' => false,
                ],
                'products' => [
                    ['name' => '60 Genesis Crystal', 'bonus' => null, 'base_price' => 16000, 'price' => 15000, 'discount_percent' => 6],
                    ['name' => '300 + 30 Genesis Crystal', 'bonus' => '+30 Bonus', 'base_price' => 79000, 'price' => 76000, 'discount_percent' => 4, 'badge' => 'Hemat'],
                ],
            ],
            [
                'game' => [
                    'slug' => 'valorant', 'name' => 'VALORANT', 'publisher' => 'Riot Games',
                    'category' => 'Tactical FPS', 'initials' => 'VAL', 'color' => '#D0354A',
                    'input_fields' => ['riot_id'], 'is_popular' => false,
                ],
                'products' => [
                    ['name' => '475 VP', 'bonus' => null, 'base_price' => 60000, 'price' => 55000, 'discount_percent' => 8],
                    ['name' => '1000 VP', 'bonus' => null, 'base_price' => 115000, 'price' => 108000, 'discount_percent' => 6, 'badge' => 'Terlaris'],
                ],
            ],
        ];

        foreach ($catalog as $item) {
            $game = Game::updateOrCreate(['slug' => $item['game']['slug']], $item['game']);

            Product::where('game_id', $game->id)->delete();

            foreach ($item['products'] as $p) {
                Product::create($p + ['game_id' => $game->id, 'is_active' => true]);
            }
        }
    }
}