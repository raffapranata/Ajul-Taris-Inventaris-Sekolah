<?php

namespace App\Http\Controllers;

use App\Models\barang;
use App\Models\laporankerusakan;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class LaporanKerusakanController extends Controller
{
    // Menampilkan semua laporan
    public function index(Request $request)
    {
        $laporans = laporankerusakan::with(['barang', 'user'])->latest()->get();

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'data' => $laporans
            ]);
        }

        return view('laporankerusakan.index', compact('laporans'));
    }

    // Form tambah laporan
    public function create()
    {
        $barang = barang::all();

        return view('laporankerusakan.create', compact('barang'));
    }

    // Simpan laporan
    public function store(Request $request)
    {
        $request->validate([
            'barang_id' => 'required|exists:barangs,id',
            'tanggal_laporan' => 'required|date',
            'keterangan' => 'nullable|string|max:255',
        ]);

        $laporan = laporankerusakan::create([
            'barang_id' => $request->barang_id,
            'user_id' => Auth::id(),
            'tanggal_laporan' => $request->tanggal_laporan,
            'keterangan' => $request->keterangan,
            'status' => 'Menunggu'
        ]);

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Laporan kerusakan berhasil ditambahkan.',
                'data' => $laporan
            ], 201);
        }

        return redirect()->route('laporankerusakan.index')
            ->with('success', 'Laporan kerusakan berhasil ditambahkan.');
    }

    // Detail laporan
    public function show(Request $request, laporankerusakan $laporankerusakan)
    {
        $laporankerusakan->load(['barang', 'user', 'perbaikan']);

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'data' => $laporankerusakan
            ]);
        }

        return view('laporankerusakan.show', compact('laporankerusakan'));
    }

    // Form edit
    public function edit(laporankerusakan $laporankerusakan)
    {
        $barang = barang::all();

        return view('laporankerusakan.edit', compact('laporankerusakan', 'barang'));
    }

    // Update laporan
    public function update(Request $request, laporankerusakan $laporankerusakan)
    {
        $request->validate([
            'barang_id' => 'required|exists:barangs,id',
            'tanggal_laporan' => 'required|date',
            'keterangan' => 'nullable|string|max:255',
            'status' => 'required|in:Menunggu,Proses,Selesai',
        ]);

        $laporankerusakan->update([
            'barang_id' => $request->barang_id,
            'user_id' => Auth::id(),
            'tanggal_laporan' => $request->tanggal_laporan,
            'keterangan' => $request->keterangan,
            'status' => $request->status,
        ]);

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Laporan kerusakan berhasil diperbarui.',
                'data' => $laporankerusakan
            ]);
        }

        return redirect()->route('laporankerusakan.index')
            ->with('success', 'Laporan kerusakan berhasil diperbarui.');
    }

    // Hapus laporan
    public function destroy(Request $request, laporankerusakan $laporankerusakan)
    {
        $laporankerusakan->delete();

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Laporan kerusakan berhasil dihapus.'
            ]);
        }

        return redirect()->route('laporankerusakan.index')
            ->with('success', 'Laporan kerusakan berhasil dihapus.');
    }
}