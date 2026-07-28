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
        Schema::create('ruangans', function (Blueprint $table) {
            $table->id();
            $table->string('kode_ruang')->unique();
            $table->string('nama_ruang');
            $table->string('penanggung_jawab')->nullable();
            $table->string('keterangan')->nullable();
            $table->timestamps();
        });

        // Add ruangan_id to barangs table if not exists
        Schema::table('barangs', function (Blueprint $table) {
            if (!Schema::hasColumn('barangs', 'ruangan_id')) {
                $table->foreignId('ruangan_id')->nullable()->constrained('ruangans')->onDelete('set null');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('barangs', function (Blueprint $table) {
            if (Schema::hasColumn('barangs', 'ruangan_id')) {
                $table->dropForeign(['ruangan_id']);
                $table->dropColumn('ruangan_id');
            }
        });
        Schema::dropIfExists('ruangans');
    }
};
