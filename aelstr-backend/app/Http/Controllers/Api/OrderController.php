<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class OrderController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'product_id' => 'required|exists:products,id',
            'player_id'  => 'required|string|max:50',
            'zone_id'    => 'nullable|string|max:20',
        ]);

        // Harga selalu diambil dari database, bukan dari request
        $product = Product::with('game')->findOrFail($data['product_id']);

        $order = Order::create([
            'invoice_code'   => 'AEL-' . strtoupper(Str::random(8)),
            'game_id'        => $product->game_id,
            'product_id'     => $product->id,
            'player_id'      => $data['player_id'],
            'zone_id'        => $data['zone_id'] ?? null,
            'price'          => $product->price,
            'payment_method' => 'midtrans',
            'status'         => 'pending',
        ]);

        return response()->json([
            'invoice_code'   => $order->invoice_code,
            'status'         => $order->status,
            'price'          => $order->price,
            'game'           => $product->game->name,
            'product'        => $product->name,
            'payment_method' => $order->payment_method,
        ], 201);
    }

    public function show(string $invoice): JsonResponse
    {
        $order = Order::with(['game', 'product'])
            ->where('invoice_code', strtoupper(trim($invoice)))
            ->first();

        if (! $order) {
            return response()->json([
                'message' => 'Kode invoice tidak ditemukan. Periksa kembali kodenya.',
            ], 404);
        }

        return response()->json([
            'invoice_code'   => $order->invoice_code,
            'status'         => $order->status,
            'price'          => $order->price,
            'game'           => $order->game->name,
            'product'        => $order->product->name,
            'player_id'      => $order->player_id,
            'zone_id'        => $order->zone_id,
            'payment_method' => $order->payment_method,
            'created_at'     => $order->created_at->toIso8601String(),
        ]);
    }
}