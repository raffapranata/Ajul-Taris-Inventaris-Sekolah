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
            if (!Schema::hasColumn('peminjaman', 'foto_pengembalian')) {
                $table->longText('foto_pengembalian')->nullable();
            }
            if (!Schema::hasColumn('peminjaman', 'catatan_pengembalian')) {
                $table->text('catatan_pengembalian')->nullable();
            }
            if (!Schema::hasColumn('peminjaman', 'jam_pengembalian')) {
                $table->dateTime('jam_pengembalian')->nullable();
            }
            if (!Schema::hasColumn('peminjaman', 'kondisi_pengembalian')) {
                $table->string('kondisi_pengembalian')->nullable();
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('peminjaman', function (Blueprint $table) {
            $table->dropColumn(['foto_pengembalian', 'catatan_pengembalian', 'jam_pengembalian', 'kondisi_pengembalian']);
        });
    }
};
