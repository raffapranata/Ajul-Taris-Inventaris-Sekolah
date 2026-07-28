import React, { useMemo } from 'react';

function RingkasanOverview({ barangs = [], peminjamans = [], laporans = [], kategoris = [] }) {
  // 1. Calculations
  const { totalStokUnit, totalBarangRegistered, totalActiveLoans, pendingApprovalCount, totalDalamPerbaikan, totalLaporanAktif, overdueLoans } = useMemo(() => {
    const totalStokUnit = barangs.reduce((acc, b) => acc + (parseInt(b.jumlah) || 0), 0);
    const totalBarangRegistered = barangs.length;
    
    const totalActiveLoans = peminjamans.filter(p => p.status === 'Disetujui' || p.status === 'Menunggu Verifikasi').length;
    const pendingApprovalCount = peminjamans.filter(p => p.status === 'Menunggu').length;

    const totalDalamPerbaikan = barangs.filter(b => b.kondisi !== 'Baik').length;
    const totalLaporanAktif = laporans.filter(l => l.status !== 'Selesai').length;

    const todayStr = new Date().toISOString().split('T')[0];
    const overdueLoans = peminjamans.filter(p => {
      return p.status === 'Disetujui' && p.tanggal_pengembalian && (todayStr > p.tanggal_pengembalian.split(' ')[0]);
    });

    return { totalStokUnit, totalBarangRegistered, totalActiveLoans, pendingApprovalCount, totalDalamPerbaikan, totalLaporanAktif, overdueLoans };
  }, [barangs, peminjamans, laporans]);

  // 2. Top Borrowed Items Ranking
  const { topBorrowedItems, maxBorrowCount } = useMemo(() => {
    const barangPinjamMap = {};
    peminjamans.forEach(p => {
      const barangId = p.barang_id;
      const qty = parseInt(p.jumlah_pinjam) || 1;
      if (barangId) {
        barangPinjamMap[barangId] = (barangPinjamMap[barangId] || 0) + qty;
      }
    });

    const topBorrowedItems = Object.keys(barangPinjamMap)
      .map(bId => {
        const bObj = barangs.find(b => String(b.id) === String(bId));
        return {
          barang: bObj || { nama_barang: `Barang #${bId}`, kode_barang: 'N/A' },
          totalTimes: barangPinjamMap[bId]
        };
      })
      .sort((a, b) => b.totalTimes - a.totalTimes)
      .slice(0, 5);

    const maxBorrowCount = topBorrowedItems[0]?.totalTimes || 1;

    return { topBorrowedItems, maxBorrowCount };
  }, [barangs, peminjamans]);

  // 3. Condition & Status Breakdown
  const { kondisiCounts, statusCounts } = useMemo(() => {
    const kondisiCounts = {
      Baik: barangs.filter(b => b.kondisi === 'Baik').length,
      'Rusak Ringan': barangs.filter(b => b.kondisi === 'Rusak Ringan').length,
      'Rusak Berat': barangs.filter(b => b.kondisi === 'Rusak Berat').length,
      Hilang: barangs.filter(b => b.kondisi === 'Hilang').length,
    };

    const statusCounts = {
      Menunggu: peminjamans.filter(p => p.status === 'Menunggu').length,
      Disetujui: peminjamans.filter(p => p.status === 'Disetujui').length,
      'Menunggu Verifikasi': peminjamans.filter(p => p.status === 'Menunggu Verifikasi').length,
      Selesai: peminjamans.filter(p => p.status === 'Selesai' || p.status === 'Selesai (Rusak)').length,
      Ditolak: peminjamans.filter(p => p.status === 'Ditolak').length,
    };

    return { kondisiCounts, statusCounts };
  }, [barangs, peminjamans]);

  return (
    <div className="d-flex flex-column gap-4">
      {/* Header Banner - Clean Minimalist */}
      <div className="card border-0 shadow-sm rounded-4 bg-white p-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <span className="badge bg-primary-subtle text-primary border border-primary-subtle rounded-pill px-3 py-1 fw-bold small">
                <i className="bi bi-speedometer2 me-1"></i> Ringkasan Utama
              </span>
              <span className="badge bg-success-subtle text-success border border-success-subtle rounded-pill px-3 py-1 fw-semibold small">
                <i className="bi bi-circle-fill me-1 small"></i> System Live
              </span>
            </div>
            <h4 className="fw-bold text-dark m-0">
              Ringkasan Analisis Inventaris Sarpras
            </h4>
            <p className="text-muted small m-0 mt-1">
              Statistik peminjaman barang, peringkat aset terpopuler, dan rekapitulasi kondisi sarpras sekolah
            </p>
          </div>

          <div className="d-flex align-items-center gap-2">
            <span className="badge bg-light text-dark border rounded-pill px-3 py-2 fw-medium">
              <i className="bi bi-calendar3 me-1 text-primary"></i> {new Date().toLocaleDateString('id-ID', { dateStyle: 'full' })}
            </span>
          </div>
        </div>
      </div>

      {/* Row 1: 4 Metric Cards - Clean, High Contrast, Border Accent */}
      <div className="row g-3">
        {/* Card 1: Total Stok */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 border-start border-4 border-primary rounded-4 bg-white p-3 shadow-sm h-100 overflow-hidden">
            <div className="d-flex align-items-center justify-content-between" style={{ minHeight: '80px' }}>
              <div className="d-flex flex-column justify-content-center" style={{ flex: 1, minWidth: 0, minHeight: '80px' }}>
                <small className="text-muted fw-bold text-uppercase d-flex align-items-center text-truncate" style={{ fontSize: '11px', letterSpacing: '0.5px', minHeight: '30px' }}>
                  Total Unit Stok Aset
                </small>
                <h3 className="fw-bold text-dark m-0 my-1">
                  {totalStokUnit} <span className="fs-6 text-muted fw-normal">Pcs</span>
                </h3>
                <small className="text-muted text-truncate d-block" style={{ fontSize: '11px', minHeight: '16px' }}>
                  {totalBarangRegistered} Jenis Barang Registered
                </small>
              </div>
              <div 
                className="bg-primary bg-opacity-10 text-primary rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 ms-2 me-1"
                style={{ width: '44px', height: '44px' }}
              >
                <i className="bi bi-box-seam fs-5"></i>
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: Sedang Dipinjam */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 border-start border-4 border-success rounded-4 bg-white p-3 shadow-sm h-100 overflow-hidden">
            <div className="d-flex align-items-center justify-content-between" style={{ minHeight: '80px' }}>
              <div className="d-flex flex-column justify-content-center" style={{ flex: 1, minWidth: 0, minHeight: '80px' }}>
                <small className="text-muted fw-bold text-uppercase d-flex align-items-center text-truncate" style={{ fontSize: '11px', letterSpacing: '0.5px', minHeight: '30px' }}>
                  Sedang Dipinjam
                </small>
                <h3 className="fw-bold text-dark m-0 my-1">
                  {totalActiveLoans} <span className="fs-6 text-muted fw-normal">Transaksi</span>
                </h3>
                <small className="text-muted text-truncate d-block" style={{ fontSize: '11px', minHeight: '16px' }}>
                  {pendingApprovalCount} Menunggu Approval
                </small>
              </div>
              <div 
                className="bg-success bg-opacity-10 text-success rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 ms-2 me-1"
                style={{ width: '44px', height: '44px' }}
              >
                <i className="bi bi-handbag fs-5"></i>
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Dalam Perbaikan */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 border-start border-4 border-warning rounded-4 bg-white p-3 shadow-sm h-100 overflow-hidden">
            <div className="d-flex align-items-center justify-content-between" style={{ minHeight: '80px' }}>
              <div className="d-flex flex-column justify-content-center" style={{ flex: 1, minWidth: 0, minHeight: '80px' }}>
                <small className="text-muted fw-bold text-uppercase d-flex align-items-center text-truncate" style={{ fontSize: '11px', letterSpacing: '0.5px', minHeight: '30px' }}>
                  Barang Dalam Perbaikan
                </small>
                <h3 className="fw-bold text-dark m-0 my-1">
                  {totalDalamPerbaikan} <span className="fs-6 text-muted fw-normal">Unit</span>
                </h3>
                <small className="text-muted text-truncate d-block" style={{ fontSize: '11px', minHeight: '16px' }}>
                  {totalLaporanAktif} Laporan Aktif
                </small>
              </div>
              <div 
                className="bg-warning bg-opacity-10 text-warning-emphasis rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 ms-2 me-1"
                style={{ width: '44px', height: '44px' }}
              >
                <i className="bi bi-tools fs-5"></i>
              </div>
            </div>
          </div>
        </div>

        {/* Card 4: Terlambat */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 border-start border-4 border-danger rounded-4 bg-white p-3 shadow-sm h-100 overflow-hidden">
            <div className="d-flex align-items-center justify-content-between" style={{ minHeight: '80px' }}>
              <div className="d-flex flex-column justify-content-center" style={{ flex: 1, minWidth: 0, minHeight: '80px' }}>
                <small className="text-muted fw-bold text-uppercase d-flex align-items-center text-truncate" style={{ fontSize: '11px', letterSpacing: '0.5px', minHeight: '30px' }}>
                  Terlambat Dikembalikan
                </small>
                <h3 className="fw-bold text-dark m-0 my-1">
                  {overdueLoans.length} <span className="fs-6 text-muted fw-normal">Peminjam</span>
                </h3>
                <small className="text-muted text-truncate d-block" style={{ fontSize: '11px', minHeight: '16px' }}>
                  Keterlambatan Peminjaman
                </small>
              </div>
              <div 
                className="bg-danger bg-opacity-10 text-danger rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 ms-2 me-1"
                style={{ width: '44px', height: '44px' }}
              >
                <i className="bi bi-exclamation-octagon fs-5"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Popular Borrowed Items Ranking & Visual Condition Breakdown */}
      <div className="row g-4">
        {/* Left Column: Top 5 Barang Paling Sering Dipinjam */}
        <div className="col-12 col-lg-7">
          <div className="card border-0 shadow-sm rounded-4 bg-white p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h6 className="fw-bold text-dark m-0">
                  <i className="bi bi-trophy-fill text-warning me-2 fs-5"></i> Top 5 Barang Paling Sering Dipinjam
                </h6>
                <small className="text-muted">Peringkat aset paling favorit dan frekuensi penggunaannya</small>
              </div>
              <span className="badge bg-light text-dark border px-3 py-2 rounded-pill small fw-medium">Peringkat Popularitas</span>
            </div>

            {topBorrowedItems.length === 0 ? (
              <div className="text-center py-5 text-muted small">
                <i className="bi bi-inbox fs-2 d-block mb-1 text-secondary"></i>
                Belum ada riwayat transaksi peminjaman barang
              </div>
            ) : (
              <div className="d-flex flex-column gap-3 mt-2">
                {topBorrowedItems.map((item, idx) => {
                  const percent = Math.round((item.totalTimes / maxBorrowCount) * 100);
                  const rankBadges = [
                    { bg: 'bg-warning text-dark', label: '🥇 #1 Paling Sering Dipinjam' },
                    { bg: 'bg-secondary text-white', label: '🥈 #2 Aset Terpopuler' },
                    { bg: 'bg-danger text-white', label: '🥉 #3 Permintaan Tinggi' },
                    { bg: 'bg-info text-dark', label: '#4 Aktif Dipinjam' },
                    { bg: 'bg-dark text-white', label: '#5 Aktif Dipinjam' }
                  ];

                  return (
                    <div key={idx} className="p-3 border border-light-subtle rounded-3 bg-light bg-opacity-30">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <div className="d-flex align-items-center gap-2">
                          <span className={`badge rounded-pill px-3 py-1 fw-semibold small ${rankBadges[idx]?.bg || 'bg-secondary'}`}>
                            {rankBadges[idx]?.label || `#${idx + 1}`}
                          </span>
                          <div>
                            <div className="fw-bold text-dark">{item.barang.nama_barang}</div>
                            <small className="text-muted">Kode: <code>{item.barang.kode_barang}</code></small>
                          </div>
                        </div>
                        <div className="text-end">
                          <span className="fw-bold text-primary fs-5">{item.totalTimes}</span> <small className="text-muted fw-semibold">Kali Pinjam</small>
                        </div>
                      </div>
                      <div className="progress rounded-pill mt-2" style={{ height: '6px' }}>
                        <div 
                          className={`progress-bar rounded-pill ${idx === 0 ? 'bg-primary' : idx === 1 ? 'bg-success' : 'bg-info'}`} 
                          role="progressbar" 
                          style={{ width: `${percent}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Visual Breakdown Kondisi & Status */}
        <div className="col-12 col-lg-5">
          <div className="d-flex flex-column gap-4 h-100">
            {/* Card Kondisi Barang */}
            <div className="card border-0 shadow-sm rounded-4 bg-white p-4 flex-fill">
              <h6 className="fw-bold text-dark mb-1">
                <i className="bi bi-pie-chart-fill text-info me-2 fs-5"></i> Persentase Kondisi Barang Fisik
              </h6>
              <small className="text-muted d-block mb-3">Distribusi status fisik aset di seluruh sekolah</small>

              <div className="d-flex flex-column gap-3">
                <div>
                  <div className="d-flex justify-content-between small fw-semibold mb-1">
                    <span className="text-dark"><i className="bi bi-check-circle-fill text-success me-1"></i> Kondisi Baik</span>
                    <span className="badge bg-success-subtle text-success border border-success-subtle">{kondisiCounts.Baik} Jenis</span>
                  </div>
                  <div className="progress rounded-pill" style={{ height: '8px' }}>
                    <div className="progress-bar bg-success rounded-pill" style={{ width: totalBarangRegistered ? `${(kondisiCounts.Baik / totalBarangRegistered) * 100}%` : '0%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="d-flex justify-content-between small fw-semibold mb-1">
                    <span className="text-dark"><i className="bi bi-exclamation-triangle-fill text-warning me-1"></i> Rusak Ringan</span>
                    <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle">{kondisiCounts['Rusak Ringan']} Jenis</span>
                  </div>
                  <div className="progress rounded-pill" style={{ height: '8px' }}>
                    <div className="progress-bar bg-warning rounded-pill" style={{ width: totalBarangRegistered ? `${(kondisiCounts['Rusak Ringan'] / totalBarangRegistered) * 100}%` : '0%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="d-flex justify-content-between small fw-semibold mb-1">
                    <span className="text-dark"><i className="bi bi-x-circle-fill text-danger me-1"></i> Rusak Berat / Hilang</span>
                    <span className="badge bg-danger-subtle text-danger border border-danger-subtle">{kondisiCounts['Rusak Berat'] + kondisiCounts.Hilang} Jenis</span>
                  </div>
                  <div className="progress rounded-pill" style={{ height: '8px' }}>
                    <div className="progress-bar bg-danger rounded-pill" style={{ width: totalBarangRegistered ? `${((kondisiCounts['Rusak Berat'] + kondisiCounts.Hilang) / totalBarangRegistered) * 100}%` : '0%' }}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Card Status Peminjaman */}
            <div className="card border-0 shadow-sm rounded-4 bg-white p-4 flex-fill">
              <h6 className="fw-bold text-dark mb-1">
                <i className="bi bi-bar-chart-line-fill text-primary me-2 fs-5"></i> Rekapitulasi Status Peminjaman
              </h6>
              <small className="text-muted d-block mb-3">Ringkasan transaksi peminjaman aktif</small>

              <div className="row g-2 text-center">
                <div className="col-4">
                  <div className="p-3 border border-light-subtle rounded-3 bg-light">
                    <small className="text-muted d-block fw-semibold mb-1" style={{ fontSize: '11px' }}>Menunggu</small>
                    <strong className="text-warning-emphasis fs-4 fw-bold">{statusCounts.Menunggu}</strong>
                  </div>
                </div>
                <div className="col-4">
                  <div className="p-3 border border-light-subtle rounded-3 bg-light">
                    <small className="text-muted d-block fw-semibold mb-1" style={{ fontSize: '11px' }}>Disetujui</small>
                    <strong className="text-success fs-4 fw-bold">{statusCounts.Disetujui}</strong>
                  </div>
                </div>
                <div className="col-4">
                  <div className="p-3 border border-light-subtle rounded-3 bg-light">
                    <small className="text-muted d-block fw-semibold mb-1" style={{ fontSize: '11px' }}>Verifikasi</small>
                    <strong className="text-info fs-4 fw-bold">{statusCounts['Menunggu Verifikasi']}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Transaksi Terbaru - Clean Minimalist Table */}
      <div className="card border-0 shadow-sm rounded-4 bg-white p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h6 className="fw-bold text-dark m-0">
              <i className="bi bi-clock-history me-2 text-primary fs-5"></i> 5 Transaksi Peminjaman Terbaru
            </h6>
            <small className="text-muted">Aktivitas peminjaman dan pengembalian paling mutakhir</small>
          </div>
          <span className="badge bg-light text-dark border px-3 py-2 rounded-pill small fw-medium">Aktivitas Terbaru Sistem</span>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>No</th>
                <th>Peminjam</th>
                <th>Barang</th>
                <th>Jumlah</th>
                <th>Tgl Pinjam</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {peminjamans.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-4 text-muted small">Belum ada transaksi peminjaman</td>
                </tr>
              ) : (
                peminjamans.slice(0, 5).map((p, idx) => (
                  <tr key={p.id || idx}>
                    <td>{idx + 1}</td>
                    <td>
                      <div className="fw-bold text-dark">{p.user?.name || 'User'}</div>
                      <div className="d-flex align-items-center gap-1 flex-wrap mt-1">
                        <span className="badge bg-secondary small">@{p.user?.username}</span>
                        {p.user?.role === 'siswa' && p.user?.kelas && (
                          <span className="badge bg-info bg-opacity-10 text-primary border border-info border-opacity-25">
                            Kelas {p.user.kelas}
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="fw-bold text-dark">{p.barang?.nama_barang || 'Barang'}</div>
                      <small className="text-muted"><code>{p.barang?.kode_barang}</code></small>
                    </td>
                    <td>
                      <span className="badge bg-info text-white fw-bold">
                        {p.jumlah_pinjam || 1} {p.barang?.satuan || 'Pcs'}
                      </span>
                    </td>
                    <td className="small text-muted">{p.tanggal_peminjaman}</td>
                    <td>
                      <span className={`badge ${
                        p.status === 'Disetujui' ? 'bg-success' :
                        p.status === 'Menunggu' ? 'bg-warning text-dark' :
                        p.status === 'Menunggu Verifikasi' ? 'bg-info text-dark' :
                        p.status === 'Selesai' ? 'bg-primary' : 'bg-danger'
                      }`}>
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default RingkasanOverview;
