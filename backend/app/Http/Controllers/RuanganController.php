<?php

namespace App\Http\Controllers;

use App\Models\ruangan;
use Illuminate\Http\Request;

class RuanganController extends Controller
{
    public function index(Request $request)
    {
        $ruangans = ruangan::with('barangs')->get();

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'data' => $ruangans
            ]);
        }

        return response()->json(['success' => true, 'data' => $ruangans]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'kode_ruang' => 'required|unique:ruangans,kode_ruang',
            'nama_ruang' => 'required|string',
            'penanggung_jawab' => 'nullable|string',
            'keterangan' => 'nullable|string'
        ]);

        $ruangan = ruangan::create($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Ruangan berhasil ditambahkan.',
            'data' => $ruangan
        ], 201);
    }

    public function show(ruangan $ruangan)
    {
        $ruangan->load('barangs');
        return response()->json(['success' => true, 'data' => $ruangan]);
    }

    public function update(Request $request, ruangan $ruangan)
    {
        $request->validate([
            'kode_ruang' => 'required|unique:ruangans,kode_ruang,' . $ruangan->id,
            'nama_ruang' => 'required|string',
            'penanggung_jawab' => 'nullable|string',
            'keterangan' => 'nullable|string'
        ]);

        $ruangan->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Ruangan berhasil diperbarui.',
            'data' => $ruangan
        ]);
    }

    public function destroy(ruangan $ruangan)
    {
        $ruangan->delete();
        return response()->json([
            'success' => true,
            'message' => 'Ruangan berhasil dihapus.'
        ]);
    }
}
