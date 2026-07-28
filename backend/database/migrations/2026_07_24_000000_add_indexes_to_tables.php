<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('peminjaman', function (Blueprint $table) {
            $table->index('user_id');
            $table->index('barang_id');
            $table->index('status');
        });

        Schema::table('barangs', function (Blueprint $table) {
            $table->index('kategori_id');
            $table->index('kondisi');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->index('role');
        });

        Schema::table('laporankerusakans', function (Blueprint $table) {
            $table->index('barang_id');
            $table->index('user_id');
            $table->index('status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('peminjaman', function (Blueprint $table) {
            $table->dropIndex(['user_id']);
            $table->dropIndex(['barang_id']);
            $table->dropIndex(['status']);
        });

        Schema::table('barangs', function (Blueprint $table) {
            $table->dropIndex(['kategori_id']);
            $table->dropIndex(['kondisi']);
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropIndex(['role']);
        });

        Schema::table('laporankerusakans', function (Blueprint $table) {
            $table->dropIndex(['barang_id']);
            $table->dropIndex(['user_id']);
            $table->dropIndex(['status']);
        });
    }
};
