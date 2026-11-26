<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Product extends Model
{
    protected $fillable = [
        'game_id', 'name', 'bonus', 'base_price', 'price',
        'discount_percent', 'badge', 'is_active',
    ];

    protected $casts = ['is_active' => 'boolean'];

    public function game(): BelongsTo
    {
        return $this->belongsTo(Game::class);
    }
}