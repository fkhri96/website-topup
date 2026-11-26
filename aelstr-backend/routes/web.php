<?php

use App\Http\Controllers\Api\GameController;
use App\Http\Controllers\Api\OrderController;
use Illuminate\Support\Facades\Route;

Route::get('/games', [GameController::class, 'index']);
Route::get('/games/{slug}', [GameController::class, 'show']);
Route::post('/orders', [OrderController::class, 'store']);
Route::get('/orders/{invoice}', [OrderController::class, 'show']);