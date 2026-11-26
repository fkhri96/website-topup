<?php

namespace App\Services;

use App\Models\Order;
use Midtrans\Config;
use Midtrans\Snap;

class MidtransService
{
    public function __construct()
    {
        Config::$serverKey    = config('midtrans.server_key');
        Config::$isProduction = (bool) config('midtrans.is_production');
        Config::$isSanitized  = true;
        Config::$is3ds        = true;
    }

    public function createSnapToken(Order $order): string
    {
        $order->loadMissing(['game', 'product']);

        return Snap::getSnapToken([
            'transaction_details' => [
                'order_id'     => $order->invoice_code,
                'gross_amount' => (int) $order->price,
            ],
            'item_details' => [[
                'id'       => (string) $order->product_id,
                'price'    => (int) $order->price,
                'quantity' => 1,
                'name'     => mb_substr($order->game->name . ' - ' . $order->product->name, 0, 50),
            ]],
            'customer_details' => [
                'first_name' => 'Pelanggan AelSTR',
            ],
            'enabled_payments' => [
                'qris',
                'gopay',
                'shopeepay',
                'bca_va',
                'bni_va',
                'bri_va',
                'permata_va',
                'other_va',
                'echannel',
                'cstore',
            ],
        ]);
    }

    // Memastikan notifikasi benar-benar datang dari Midtrans
    public function verifySignature(array $data): bool
    {
        $expected = hash(
            'sha512',
            ($data['order_id'] ?? '')
            . ($data['status_code'] ?? '')
            . ($data['gross_amount'] ?? '')
            . config('midtrans.server_key')
        );

        return hash_equals($expected, $data['signature_key'] ?? '');
    }
}