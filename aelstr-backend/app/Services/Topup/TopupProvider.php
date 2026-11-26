<?php

namespace App\Services\Topup;

use App\Models\Order;

interface TopupProvider
{
    /**
     * Mengembalikan: ['success' => bool, 'ref' => ?string, 'message' => ?string]
     */
    public function topup(Order $order): array;
}