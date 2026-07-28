<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::updateOrCreate(
            ['username' => 'superadmin'],
            [
                'name' => 'Super Administrator',
                'role' => 'superadmin',
                'password' => Hash::make('123'),
            ]
        );

        User::updateOrCreate(
            ['username' => 'admin'],
            [
                'name' => 'Admin Sarpras',
                'role' => 'admin_sarpras',
                'password' => Hash::make('123'),
            ]
        );

        User::updateOrCreate(
            ['username' => 'teknisi'],
            [
                'name' => 'Teknisi Utama',
                'role' => 'teknisi',
                'password' => Hash::make('123'),
            ]
        );

        User::updateOrCreate(
            ['username' => 'guru'],
            [
                'name' => 'Guru Pengajar',
                'role' => 'guru',
                'password' => Hash::make('123'),
            ]
        );

        // Seed Sample Kategori
        $katElektronik = \App\Models\kategoribarang::firstOrCreate(['name' => 'Elektronik & Laptop']);
        $katMedia = \App\Models\kategoribarang::firstOrCreate(['name' => 'Media Pembelajaran']);
        $katATK = \App\Models\kategoribarang::firstOrCreate(['name' => 'Alat Tulis & Kertas']);
        $katKabel = \App\Models\kategoribarang::firstOrCreate(['name' => 'Kabel & Jaringan']);

        // Seed Sample Barang dengan Berbagai Satuan (Unit, Pack, Box, Set, Roll, Pcs)
        \App\Models\barang::updateOrCreate(
            ['kode_barang' => 'BRG-1001'],
            [
                'kategori_id' => $katElektronik->id,
                'nama_barang' => 'Laptop Asus ROG Lab Komputer',
                'jumlah' => 15,
                'satuan' => 'Unit',
                'kondisi' => 'Baik',
                'lokasi' => 'Lab Komputer 1',
                'tanggal_masuk' => now()
            ]
        );

        \App\Models\barang::updateOrCreate(
            ['kode_barang' => 'BRG-1002'],
            [
                'kategori_id' => $katMedia->id,
                'nama_barang' => 'Proyektor Epson LCD Portable',
                'jumlah' => 8,
                'satuan' => 'Unit',
                'kondisi' => 'Baik',
                'lokasi' => 'Ruang Sarpras',
                'tanggal_masuk' => now()
            ]
        );

        \App\Models\barang::updateOrCreate(
            ['kode_barang' => 'BRG-1003'],
            [
                'kategori_id' => $katATK->id,
                'nama_barang' => 'Spidol Boardmarker Snowman Hitam',
                'jumlah' => 25,
                'satuan' => 'Pack',
                'kondisi' => 'Baik',
                'lokasi' => 'Gudang ATK',
                'tanggal_masuk' => now()
            ]
        );

        \App\Models\barang::updateOrCreate(
            ['kode_barang' => 'BRG-1004'],
            [
                'kategori_id' => $katATK->id,
                'nama_barang' => 'Kertas A4 HVS 80gr PaperOne',
                'jumlah' => 30,
                'satuan' => 'Box',
                'kondisi' => 'Baik',
                'lokasi' => 'Gudang ATK',
                'tanggal_masuk' => now()
            ]
        );

        \App\Models\barang::updateOrCreate(
            ['kode_barang' => 'BRG-1005'],
            [
                'kategori_id' => $katMedia->id,
                'nama_barang' => 'Microphone Wireless Sound System',
                'jumlah' => 6,
                'satuan' => 'Set',
                'kondisi' => 'Baik',
                'lokasi' => 'Ruang Aula Utama',
                'tanggal_masuk' => now()
            ]
        );

        \App\Models\barang::updateOrCreate(
            ['kode_barang' => 'BRG-1006'],
            [
                'kategori_id' => $katKabel->id,
                'nama_barang' => 'Kabel LAN UTP Cat6 Belden 305m',
                'jumlah' => 4,
                'satuan' => 'Roll',
                'kondisi' => 'Baik',
                'lokasi' => 'Gudang IT',
                'tanggal_masuk' => now()
            ]
        );
    }
}
