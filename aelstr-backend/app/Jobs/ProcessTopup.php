<?php

namespace App\Jobs;

use App\Models\Order;
use App\Services\Topup\TopupProvider;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class ProcessTopup implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;
    public int $backoff = 60;

    public function __construct(public int $orderId) {}

    public function handle(TopupProvider $provider): void
    {
        $order = Order::with('product')->find($this->orderId);

        if (! $order || $order->topup_status === 'success') {
            return;
        }

        $order->update(['topup_status' => 'processing']);

        try {
            $result = $provider->topup($order);
        } catch (\Throwable $e) {
            Log::error('Top up gagal sementara', [
                'invoice' => $order->invoice_code,
                'error'   => $e->getMessage(),
            ]);
            throw $e;
        }

        $order->update([
            'topup_status'  => $result['success'] ? 'success' : 'failed',
            'status'        => $result['success'] ? 'success' : 'failed',
            'provider_ref'  => $result['ref'],
            'topup_message' => $result['message'],
        ]);
    }

    public function failed(\Throwable $e): void
    {
        Order::where('id', $this->orderId)->update([
            'topup_status'  => 'failed',
            'status'        => 'failed',
            'topup_message' => 'Gagal setelah beberapa percobaan: ' . $e->getMessage(),
        ]);
    }
}