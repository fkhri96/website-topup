<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Game extends Model
{
    protected $fillable = [
        'slug', 'name', 'publisher', 'category', 'initials',
        'color', 'input_fields', 'is_popular',
    ];

    protected $casts = [
        'input_fields' => 'array',
        'is_popular' => 'boolean',
    ];

    public function products(): HasMany
    {
        return $this->hasMany(Product::class)
            ->where('is_active', true)
            ->orderBy('price');
    }
}