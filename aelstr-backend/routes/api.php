<?php

use App\Http\Controllers\Api\GameController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\PaymentController;
use Illuminate\Support\Facades\Route;

Route::get('/games', [GameController::class, 'index']);
Route::get('/games/{slug}', [GameController::class, 'show']);

Route::post('/orders', [OrderController::class, 'store']);
Route::get('/orders/{invoice}', [OrderController::class, 'show']);
Route::post('/orders/{invoice}/pay', [PaymentController::class, 'snapToken']);

Route::post('/midtrans/notification', [PaymentController::class, 'notification']);