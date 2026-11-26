<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->string('snap_token')->nullable();
            $table->string('provider_ref')->nullable();
            $table->string('topup_status')->default('none');
            $table->string('topup_message')->nullable();
            $table->timestamp('paid_at')->nullable();
        });

        Schema::table('products', function (Blueprint $table) {
            $table->string('provider_code')->nullable()->after('name');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn(['snap_token', 'provider_ref', 'topup_status', 'topup_message', 'paid_at']);
        });

        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn('provider_code');
        });
    }
};