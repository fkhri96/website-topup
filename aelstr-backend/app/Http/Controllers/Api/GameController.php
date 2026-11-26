<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Game;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GameController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $games = Game::with('products')
            ->when($request->query('category'), fn ($q, $c) => $q->where('category', $c))
            ->when($request->query('q'), fn ($q, $s) => $q->where('name', 'like', "%{$s}%"))
            ->orderByDesc('is_popular')
            ->orderBy('name')
            ->get();

        return response()->json($games);
    }

    public function show(string $slug): JsonResponse
    {
        $game = Game::with('products')->where('slug', $slug)->firstOrFail();

        return response()->json($game);
    }
}