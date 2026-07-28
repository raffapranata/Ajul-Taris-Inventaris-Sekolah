<?php

namespace App\Http\Controllers;

use App\Models\barang;
use App\Models\kategoribarang;
use Illuminate\Http\Request;

class BarangController extends Controller
{
    // Menampilkan semua barang
    public function index(Request $request)
    {
        $barangs = barang::with(['kategori', 'ruangan'])->get();

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'data' => $barangs
            ]);
        }

        return view('barang.index', compact('barangs'));
    }

    // Form tambah barang
    public function create()
    {
        $kategori = kategoribarang::all();

        return view('barang.create', compact('kategori'));
    }

    // Simpan barang
    public function store(Request $request)
    {
        $request->validate([
            'kategori_id' => 'required|exists:kategoribarangs,id',
            'ruangan_id' => 'nullable|exists:ruangans,id',
            'kode_barang' => 'required|unique:barangs,kode_barang',
            'nama_barang' => 'required',
            'jumlah' => 'required|integer|min:1',
            'satuan' => 'nullable|string',
            'kondisi' => 'required|in:Baik,Rusak Ringan,Rusak Berat,Hilang',
            'lokasi' => 'required',
            'tanggal_masuk' => 'required|date'
        ]);

        $data = $request->all();
        if (empty($data['satuan'])) {
            $data['satuan'] = 'Pcs';
        }

        $barang = barang::create($data);

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Barang berhasil ditambahkan.',
                'data' => $barang
            ], 201);
        }

        return redirect()->route('barang.index')
            ->with('success', 'Barang berhasil ditambahkan.');
    }

    // Detail barang
    public function show(Request $request, barang $barang)
    {
        $barang->load('kategori');

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'data' => $barang
            ]);
        }

        return view('barang.show', compact('barang'));
    }

    // Form edit
    public function edit(barang $barang)
    {
        $kategori = kategoribarang::all();

        return view('barang.edit', compact('barang', 'kategori'));
    }

    // Update barang
    public function update(Request $request, barang $barang)
    {
        $request->validate([
            'kategori_id' => 'required|exists:kategoribarangs,id',
            'kode_barang' => 'required|unique:barangs,kode_barang,' . $barang->id,
            'nama_barang' => 'required',
            'jumlah' => 'required|integer|min:0',
            'satuan' => 'nullable|string',
            'kondisi' => 'required|in:Baik,Rusak Ringan,Rusak Berat,Hilang',
            'lokasi' => 'required',
            'tanggal_masuk' => 'required|date'
        ]);

        $data = $request->all();
        if (empty($data['satuan'])) {
            $data['satuan'] = 'Pcs';
        }

        $barang->update($data);

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Barang berhasil diperbarui.',
                'data' => $barang
            ]);
        }

        return redirect()->route('barang.index')
            ->with('success', 'Barang berhasil diperbarui.');
    }

    // Hapus barang
    public function destroy(Request $request, barang $barang)
    {
        $barang->delete();

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Barang berhasil dihapus.'
            ]);
        }

        return redirect()->route('barang.index')
            ->with('success', 'Barang berhasil dihapus.');
    }
}