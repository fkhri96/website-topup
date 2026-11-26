<?php

namespace App\Services\Topup;

use App\Models\Order;
use Illuminate\Support\Facades\Http;

class ApiTopupProvider implements TopupProvider
{
    public function topup(Order $order): array
    {
        // CONTOH. Sesuaikan endpoint dan format dengan dokumentasi penyedia.
        $response = Http::withToken(config('topup.api_key'))
            ->acceptJson()
            ->timeout(30)
            ->post(rtrim(config('topup.base_url'), '/') . '/transaksi', [
                'ref_id'       => $order->invoice_code,
                'service_code' => $order->product->provider_code,
                'target'       => $order->player_id,
                'zone'         => $order->zone_id,
            ]);

        $body = $response->json() ?? [];

        return [
            'success' => $response->successful() && ($body['status'] ?? null) === 'success',
            'ref'     => $body['trx_id'] ?? null,
            'message' => $body['message'] ?? 'Tidak ada pesan dari penyedia',
        ];
    }
}