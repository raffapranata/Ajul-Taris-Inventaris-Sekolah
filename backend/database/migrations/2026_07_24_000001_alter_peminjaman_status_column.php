<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Modify status column in peminjaman table from ENUM to VARCHAR(50)
        // to support 'Menunggu Verifikasi', 'Selesai (Rusak)', 'Hilang', etc.
        DB::statement("ALTER TABLE peminjaman MODIFY status VARCHAR(50) NOT NULL DEFAULT 'Menunggu'");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("ALTER TABLE peminjaman MODIFY status ENUM('Menunggu', 'Disetujui', 'Ditolak', 'Selesai') NOT NULL DEFAULT 'Menunggu'");
    }
};
