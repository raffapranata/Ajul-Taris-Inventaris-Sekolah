<?php

namespace App\Http\Controllers;

use App\Models\peminjaman;
use App\Models\barang;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class PeminjamanController extends Controller
{
    // Menampilkan semua data peminjaman
    public function index(Request $request)
    {
        $peminjamans = Peminjaman::with('barang', 'user')->get();

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'data' => $peminjamans
            ]);
        }

        return view('peminjaman.index', compact('peminjamans'));
    }

    // Form tambah peminjaman
    public function create()
    {
        $barang = barang::where('jumlah', '>', 0)->get();

        return view('peminjaman.create', compact('barang'));
    }

    // Simpan peminjaman
    public function store(Request $request)
    {
        $request->validate([
            'barang_id' => 'required|exists:barangs,id',
            'jumlah_pinjam' => 'required|integer|min:1',
            'tanggal_peminjaman' => 'required|date',
            'tanggal_pengembalian' => 'nullable|date|after_or_equal:tanggal_peminjaman',
        ]);

        // Batas maksimal 3 peminjaman aktif per pengguna
        $activeLoansCount = peminjaman::where('user_id', Auth::id())
            ->whereIn('status', ['Menunggu', 'Disetujui', 'Menunggu Verifikasi'])
            ->count();

        if ($activeLoansCount >= 3) {
            $limitMsg = "Anda telah mencapai batas maksimal 3 peminjaman aktif. Harap kembalikan barang yang sedang dipinjam terlebih dahulu.";
            if ($request->wantsJson()) {
                return response()->json(['success' => false, 'message' => $limitMsg], 422);
            }
            return back()->with('error', $limitMsg);
        }

        $barang = barang::findOrFail($request->barang_id);
        $jumlahPinjam = (int) $request->input('jumlah_pinjam', 1);

        if ($barang->jumlah < $jumlahPinjam) {
            $satuanStr = $barang->satuan ? $barang->satuan : 'Pcs';
            $errMsg = "Jumlah pinjam ({$jumlahPinjam} {$satuanStr}) melebihi stok yang tersedia ({$barang->jumlah} {$satuanStr}).";
            if ($request->wantsJson()) {
                return response()->json([
                    'success' => false,
                    'message' => $errMsg
                ], 422);
            }
            return back()->with('error', $errMsg);
        }

        $now = now();
        $tglPinjam = $request->tanggal_peminjaman;
        if ($tglPinjam && strlen($tglPinjam) <= 10) {
            $tglPinjam = $tglPinjam . ' ' . $now->format('H:i:s');
        } elseif (!$tglPinjam) {
            $tglPinjam = $now->format('Y-m-d H:i:s');
        }

        $tglKembali = $request->tanggal_pengembalian;
        if ($tglKembali && strlen($tglKembali) <= 10) {
            $tglKembali = $tglKembali . ' ' . $now->format('H:i:s');
        }

        $peminjaman = peminjaman::create([
            'user_id' => Auth::id(),
            'barang_id' => $request->barang_id,
            'jumlah_pinjam' => $jumlahPinjam,
            'tanggal_peminjaman' => $tglPinjam,
            'tanggal_pengembalian' => $tglKembali,
            'status' => 'Menunggu'
        ]);

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Peminjaman berhasil diajukan.',
                'data' => $peminjaman
            ], 201);
        }

        return redirect()->route('peminjaman.index')
            ->with('success', 'Peminjaman berhasil diajukan.');
    }

    // Detail
    public function show(Request $request, peminjaman $peminjaman)
    {
        $peminjaman->load('barang', 'user');

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'data' => $peminjaman
            ]);
        }

        return view('peminjaman.show', compact('peminjaman'));
    }

    // Form edit
    public function edit(peminjaman $peminjaman)
    {
        $barang = barang::all();

        return view('peminjaman.edit', compact('peminjaman', 'barang'));
    }

    // Update
    public function update(Request $request, peminjaman $peminjaman)
    {
        $request->validate([
            'barang_id' => 'required|exists:barangs,id',
            'jumlah_pinjam' => 'nullable|integer|min:1',
            'tanggal_peminjaman' => 'required|date',
            'tanggal_pengembalian' => 'nullable|date|after_or_equal:tanggal_peminjaman',
            'status' => 'required|in:Menunggu,Disetujui,Menunggu Verifikasi,Selesai,Ditolak,Selesai (Rusak),Hilang'
        ]);

        $peminjaman->update($request->all());

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Data berhasil diperbarui.',
                'data' => $peminjaman
            ]);
        }

        return redirect()->route('peminjaman.index')
            ->with('success', 'Data berhasil diperbarui.');
    }

    // Hapus
    public function destroy(Request $request, peminjaman $peminjaman)
    {
        $peminjaman->delete();

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Data berhasil dihapus.'
            ]);
        }

        return redirect()->route('peminjaman.index')
            ->with('success', 'Data berhasil dihapus.');
    }

    // Admin menyetujui peminjaman
    public function setujui(Request $request, peminjaman $peminjaman)
    {
        $barang = barang::findOrFail($peminjaman->barang_id);
        $jumlahPinjam = $peminjaman->jumlah_pinjam ?: 1;

        if ($barang->jumlah < $jumlahPinjam) {
            $satuanStr = $barang->satuan ? $barang->satuan : 'Pcs';
            $errMsg = "Stok barang tidak mencukupi ({$barang->jumlah} {$satuanStr} tersisa, dibutuhkan {$jumlahPinjam} {$satuanStr}).";
            if ($request->wantsJson()) {
                return response()->json(['success' => false, 'message' => $errMsg], 400);
            }
            return back()->with('error', $errMsg);
        }

        $barang->decrement('jumlah', $jumlahPinjam);

        $peminjaman->update([
            'status' => 'Disetujui'
        ]);

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => "Peminjaman {$jumlahPinjam} {$barang->satuan} disetujui.",
                'data' => $peminjaman
            ]);
        }

        return back()->with('success', 'Peminjaman disetujui.');
    }

    // Admin menolak
    public function tolak(Request $request, peminjaman $peminjaman)
    {
        $peminjaman->update([
            'status' => 'Ditolak'
        ]);

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Peminjaman ditolak.',
                'data' => $peminjaman
            ]);
        }

        return back()->with('success', 'Peminjaman ditolak.');
    }

    // Peminjam (Siswa/User) mengajukan pengembalian mandiri dengan foto & catatan
    public function ajukanPengembalian(Request $request, peminjaman $peminjaman)
    {
        $request->validate([
            'foto_pengembalian' => 'required|string',
            'catatan_pengembalian' => 'nullable|string|max:500'
        ]);

        $jamSekarang = now()->setTimezone('Asia/Jakarta')->format('Y-m-d H:i:s');

        $peminjaman->update([
            'foto_pengembalian' => $request->foto_pengembalian,
            'catatan_pengembalian' => $request->catatan_pengembalian,
            'jam_pengembalian' => $jamSekarang,
            'status' => 'Menunggu Verifikasi'
        ]);

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Pengajuan pengembalian berhasil dikirim pada ' . $jamSekarang . '. Menunggu verifikasi Staff.',
                'data' => $peminjaman
            ]);
        }

        return back()->with('success', 'Pengajuan pengembalian berhasil dikirim.');
    }

    // Admin/Staff memverifikasi pengembalian dengan kualifikasi kondisi (Baik, Rusak, Hilang)
    public function selesai(Request $request, peminjaman $peminjaman)
    {
        $kondisi = $request->input('kondisi_pengembalian', 'Baik');
        $barang = barang::findOrFail($peminjaman->barang_id);
        $jumlahPinjam = $peminjaman->jumlah_pinjam ?: 1;

        if ($kondisi === 'Baik') {
            $barang->increment('jumlah', $jumlahPinjam);
            $peminjaman->update([
                'status' => 'Selesai',
                'kondisi_pengembalian' => 'Baik'
            ]);
            $msg = "Pengembalian barang ({$jumlahPinjam} {$barang->satuan}) berhasil diverifikasi dengan kondisi BAIK.";
        } else if ($kondisi === 'Rusak') {
            // Otomatis terbitkan Laporan Kerusakan untuk Teknisi
            \App\Models\laporankerusakan::create([
                'user_id' => $peminjaman->user_id,
                'barang_id' => $peminjaman->barang_id,
                'keterangan' => "Kerusakan saat dikembalikan: " . ($peminjaman->catatan_pengembalian ?: 'Tidak ada ket.'),
                'status' => 'Menunggu'
            ]);

            $peminjaman->update([
                'status' => 'Selesai (Rusak)',
                'kondisi_pengembalian' => 'Rusak'
            ]);
            $msg = "Pengembalian diverifikasi sebagai RUSAK. Laporan kerusakan otomatis diteruskan ke Teknisi.";
        } else {
            // Hilang - Otomatis nonaktifkan akun peminjam
            $borrower = \App\Models\User::find($peminjaman->user_id);
            if ($borrower) {
                $borrower->update(['is_active' => false]);
            }

            $peminjaman->update([
                'status' => 'Hilang',
                'kondisi_pengembalian' => 'Hilang'
            ]);
            $msg = "Pengembalian diverifikasi sebagai HILANG. Akun peminjam (" . ($borrower ? $borrower->name : 'User') . ") telah dinonaktifkan secara otomatis.";
        }

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => $msg,
                'data' => $peminjaman
            ]);
        }

        return back()->with('success', $msg);
    }
}