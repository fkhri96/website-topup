<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Jobs\ProcessTopup;
use App\Models\Order;
use App\Services\MidtransService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    // Dipanggil frontend untuk membuka popup pembayaran
    public function snapToken(string $invoice, MidtransService $midtrans): JsonResponse
    {
        $order = Order::where('invoice_code', $invoice)->firstOrFail();

        if ($order->status !== 'pending') {
            return response()->json(['message' => 'Pesanan ini sudah diproses.'], 422);
        }

        if (! $order->snap_token) {
            $order->snap_token = $midtrans->createSnapToken($order);
            $order->save();
        }

        return response()->json(['snap_token' => $order->snap_token]);
    }

    // Dipanggil Midtrans setiap status pembayaran berubah
    public function notification(Request $request, MidtransService $midtrans): JsonResponse
    {
        $data = $request->all();

        if (! $midtrans->verifySignature($data)) {
            return response()->json(['message' => 'Signature tidak valid'], 403);
        }

        $order = Order::where('invoice_code', $data['order_id'] ?? '')->first();

        if (! $order) {
            return response()->json(['message' => 'Order tidak ditemukan'], 404);
        }

        $status = $data['transaction_status'] ?? '';

        // Hanya proses saat masih pending, supaya notifikasi ulang tidak memproses dua kali
        if ($order->status === 'pending') {
            if (in_array($status, ['capture', 'settlement'], true)) {
                $order->update(['status' => 'paid', 'paid_at' => now()]);
                ProcessTopup::dispatch($order->id);
            } elseif (in_array($status, ['deny', 'cancel', 'expire', 'failure'], true)) {
                $order->update(['status' => 'failed']);
            }
        }

        return response()->json(['ok' => true]);
    }
}