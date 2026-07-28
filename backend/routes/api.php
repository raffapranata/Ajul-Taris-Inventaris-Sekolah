<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\BarangController;
use App\Http\Controllers\KategoriBarangController;
use App\Http\Controllers\PeminjamanController;
use App\Http\Controllers\LaporanKerusakanController;
use App\Http\Controllers\PerbaikanController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\RuanganController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Public API Routes
Route::post('/login', [AuthController::class, 'login']);

// Protected API Routes (Sanctum)
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request) {
        return response()->json([
            'success' => true,
            'user' => $request->user()
        ]);
    });

    Route::post('/logout', [AuthController::class, 'logout']);

    // Resource Endpoints
    Route::apiResource('barang', BarangController::class);
    Route::apiResource('kategori', KategoriBarangController::class);
    Route::apiResource('ruangan', RuanganController::class);
    Route::apiResource('peminjaman', PeminjamanController::class);
    Route::put('/peminjaman/{peminjaman}/setujui', [PeminjamanController::class, 'setujui']);
    Route::put('/peminjaman/{peminjaman}/tolak', [PeminjamanController::class, 'tolak']);
    Route::put('/peminjaman/{peminjaman}/selesai', [PeminjamanController::class, 'selesai']);
    Route::put('/peminjaman/{peminjaman}/ajukan-pengembalian', [PeminjamanController::class, 'ajukanPengembalian']);

    Route::apiResource('laporankerusakan', LaporanKerusakanController::class);
    Route::apiResource('perbaikan', PerbaikanController::class);
    Route::apiResource('user', UserController::class);
    Route::put('/user/{user}/toggle-status', [UserController::class, 'toggleStatus']);
});

