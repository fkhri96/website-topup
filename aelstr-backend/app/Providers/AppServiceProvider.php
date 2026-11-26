<?php

namespace App\Providers;

use App\Services\Topup\ApiTopupProvider;
use App\Services\Topup\TopupProvider;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Daftarkan layanan aplikasi.
     */
    public function register(): void
    {
        // Ganti ApiTopupProvider dengan provider lain kalau nanti pindah penyedia
        $this->app->bind(TopupProvider::class, ApiTopupProvider::class);
    }

    /**
     * Jalankan setelah semua layanan siap.
     */
    public function boot(): void
    {
        //
    }
}