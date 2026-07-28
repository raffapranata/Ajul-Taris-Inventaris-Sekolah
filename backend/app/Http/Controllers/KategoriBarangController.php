<?php

namespace App\Http\Controllers;

use App\Models\kategoribarang;
use Illuminate\Http\Request;

class KategoriBarangController extends Controller
{
    // Daftar kategori
    public function index(Request $request)
    {
        $kategori = kategoribarang::all();

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'data' => $kategori
            ]);
        }

        return view('kategori.index', compact('kategori'));
    }

    // Form tambah kategori
    public function create()
    {
        return view('kategori.create');
    }

    // Simpan kategori
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|unique:kategoribarangs,name'
        ]);

        $kategori = kategoribarang::create([
            'name' => $request->name
        ]);

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Kategori berhasil ditambahkan.',
                'data' => $kategori
            ], 201);
        }

        return redirect()->route('kategori.index')
            ->with('success', 'Kategori berhasil ditambahkan.');
    }

    // Detail kategori
    public function show(Request $request, kategoribarang $kategori)
    {
        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'data' => $kategori
            ]);
        }

        return view('kategori.show', compact('kategori'));
    }

    // Form edit
    public function edit(kategoribarang $kategori)
    {
        return view('kategori.edit', compact('kategori'));
    }

    // Update kategori
    public function update(Request $request, kategoribarang $kategori)
    {
        $request->validate([
            'name' => 'required|unique:kategoribarangs,name,' . $kategori->id
        ]);

        $kategori->update([
            'name' => $request->name
        ]);

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Kategori berhasil diperbarui.',
                'data' => $kategori
            ]);
        }

        return redirect()->route('kategori.index')
            ->with('success', 'Kategori berhasil diperbarui.');
    }

    // Hapus kategori
    public function destroy(Request $request, kategoribarang $kategori)
    {
        $kategori->delete();

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Kategori berhasil dihapus.'
            ]);
        }

        return redirect()->route('kategori.index')
            ->with('success', 'Kategori berhasil dihapus.');
    }
}