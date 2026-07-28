import { useState, useEffect, useMemo } from 'react';
import { barangApi, peminjamanApi, laporanKerusakanApi } from '../../../api/Api';
import ExportCSVModal from './ExportCSVModal';
import HistoryDateFilterBar, { filterHistoryByDate } from './HistoryDateFilterBar';

function UserDashboard({ currentUser, initialTab = 'katalog' }) {
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const [barangs, setBarangs] = useState([]);
  const [peminjamans, setPeminjamans] = useState([]);
  const [laporans, setLaporans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });

  // Export CSV Modal State
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportDataType, setExportDataType] = useState('peminjaman');

  // History Date Filter State (Default 'hari' for Auto-Reset Harian)
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const currentMonthStr = useMemo(() => new Date().toISOString().slice(0, 7), []);
  const currentYearStr = useMemo(() => String(new Date().getFullYear()), []);

  const [historyFilterMode, setHistoryFilterMode] = useState('hari');
  const [historyDate, setHistoryDate] = useState(todayStr);
  const [historyMonth, setHistoryMonth] = useState(currentMonthStr);
  const [historyYear, setHistoryYear] = useState(currentYearStr);

  const filteredPeminjamans = useMemo(() => {
    return filterHistoryByDate(peminjamans, {
      filterMode: historyFilterMode,
      selectedDate: historyDate,
      selectedMonth: historyMonth,
      selectedYear: historyYear
    });
  }, [peminjamans, historyFilterMode, historyDate, historyMonth, historyYear]);

  const filteredLaporans = useMemo(() => {
    return filterHistoryByDate(laporans, {
      filterMode: historyFilterMode,
      selectedDate: historyDate,
      selectedMonth: historyMonth,
      selectedYear: historyYear
    });
  }, [laporans, historyFilterMode, historyDate, historyMonth, historyYear]);

  // Modal Pinjam
  const [showPinjamModal, setShowPinjamModal] = useState(false);
  const [selectedBarang, setSelectedBarang] = useState(null);
  const [pinjamForm, setPinjamForm] = useState({
    barang_id: '',
    jumlah_pinjam: 1,
    tanggal_peminjaman: new Date().toISOString().split('T')[0],
    tanggal_pengembalian: ''
  });

  // Modal Lapor Kerusakan
  const [showLaporModal, setShowLaporModal] = useState(false);
  const [laporForm, setLaporForm] = useState({
    barang_id: '',
    tanggal_laporan: new Date().toISOString().split('T')[0],
    keterangan: ''
  });

  // Modal Return Barang (Mandiri)
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [selectedPeminjaman, setSelectedPeminjaman] = useState(null);
  const [returnForm, setReturnForm] = useState({
    foto_pengembalian: '',
    catatan_pengembalian: ''
  });

  const handleOpenReturnModal = (peminjamanItem) => {
    setSelectedPeminjaman(peminjamanItem);
    setReturnForm({
      foto_pengembalian: '',
      catatan_pengembalian: ''
    });
    setShowReturnModal(true);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.src = reader.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxDim = 800;
          let width = img.width;
          let height = img.height;
          if (width > height) {
            if (width > maxDim) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            }
          } else {
            if (height > maxDim) {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
          setReturnForm(prev => ({ ...prev, foto_pengembalian: compressedBase64 }));
        };
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitReturn = async (e) => {
    e.preventDefault();
    if (!returnForm.foto_pengembalian) {
      showAlert('danger', 'Harap unggah foto kondisi pengembalian barang.');
      return;
    }
    try {
      await peminjamanApi.ajukanPengembalian(selectedPeminjaman.id, returnForm);
      showAlert('success', 'Pengajuan pengembalian berhasil dikirim! Menunggu verifikasi Staff.');
      setShowReturnModal(false);
      fetchData();
    } catch (err) {
      showAlert('danger', err.response?.data?.message || 'Gagal mengirim pengajuan pengembalian.');
    }
  };

  const fetchData = async (isInitial = false) => {
    if (isInitial) setLoading(true);
    try {
      const [resB, resP, resL] = await Promise.all([
        barangApi.getAll(),
        peminjamanApi.getAll(),
        laporanKerusakanApi.getAll()
      ]);
      setBarangs(resB.data?.data || []);
      
      // Filter peminjaman dan laporan milik user sendiri (jika ada relasi user_id)
      const myPeminjaman = (resP.data?.data || []).filter(p => p.user_id === currentUser.id);
      const myLaporan = (resL.data?.data || []).filter(l => l.user_id === currentUser.id);

      setPeminjamans(myPeminjaman.length > 0 ? myPeminjaman : (resP.data?.data || []));
      setLaporans(myLaporan.length > 0 ? myLaporan : (resL.data?.data || []));
    } catch (err) {
      if (isInitial) showAlert('danger', err.response?.data?.message || 'Gagal memuat katalog barang.');
    } finally {
      if (isInitial) setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(true);
    const interval = setInterval(() => {
      if (!document.hidden) {
        fetchData(false);
      }
    }, 12000); // Optimized auto refresh interval
    return () => clearInterval(interval);
  }, []);

  const showAlert = (type, message) => {
    setAlert({ show: true, type, message });
    setTimeout(() => setAlert({ show: false, type: '', message: '' }), 4000);
  };

  // --- SUBMIT PEMINJAMAN ---
  const handleOpenPinjamModal = (b) => {
    if (b.jumlah <= 0) {
      showAlert('warning', 'Stok barang ini sedang habis.');
      return;
    }
    setSelectedBarang(b);
    setPinjamForm({
      barang_id: b.id,
      jumlah_pinjam: 1,
      tanggal_peminjaman: new Date().toISOString().split('T')[0],
      tanggal_pengembalian: ''
    });
    setShowPinjamModal(true);
  };

  const handleSubmitPinjam = async (e) => {
    e.preventDefault();
    try {
      await peminjamanApi.create(pinjamForm);
      showAlert('success', 'Pengajuan peminjaman berhasil dibuat! Menunggu persetujuan Admin.');
      setShowPinjamModal(false);
      fetchData();
    } catch (err) {
      showAlert('danger', err.response?.data?.message || 'Gagal mengajukan peminjaman.');
    }
  };

  // --- SUBMIT LAPORAN KERUSAKAN ---
  const handleOpenLaporModal = () => {
    setLaporForm({
      barang_id: barangs[0]?.id || '',
      tanggal_laporan: new Date().toISOString().split('T')[0],
      keterangan: ''
    });
    setShowLaporModal(true);
  };

  const handleSubmitLapor = async (e) => {
    e.preventDefault();
    try {
      await laporanKerusakanApi.create(laporForm);
      showAlert('success', 'Laporan kerusakan barang berhasil dikirim ke Teknisi!');
      setShowLaporModal(false);
      fetchData();
    } catch (err) {
      showAlert('danger', err.response?.data?.message || 'Gagal mengirim laporan kerusakan.');
    }
  };

  return (
    <div className="card border-0 shadow-sm rounded-4 bg-white p-4">
      {alert.show && (
        <div className={`alert alert-${alert.type} alert-dismissible fade show`} role="alert">
          {alert.message}
          <button type="button" className="btn-close" onClick={() => setAlert({ show: false })}></button>
        </div>
      )}



      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-info" role="status"></div>
          <p className="text-muted small mt-2">Memuat katalog barang...</p>
        </div>
      ) : (
        <>
          {/* TAB 1: KATALOG BARANG */}
          {activeTab === 'katalog' && (
            <div>
              <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                <h6 className="fw-bold m-0 text-dark">Daftar Barang Sekolah yang Dapat Dipinjam</h6>
                <button onClick={handleOpenLaporModal} className="btn btn-outline-danger btn-sm rounded-3">
                  <i className="bi bi-exclamation-octagon me-1"></i> Laporkan Barang Rusak
                </button>
              </div>

              <div className="row g-3">
                {barangs.length === 0 ? (
                  <div className="col-12 text-center py-5 text-muted">Belum ada katalog barang tersedia</div>
                ) : (
                  barangs.map(b => (
                    <div key={b.id} className="col-12 col-md-6 col-lg-4">
                      <div className="card h-100 border-0 shadow-sm rounded-4 bg-light p-3 position-relative">
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <span className="badge bg-white text-dark border">
                            {b.kategori?.name || 'Inventaris'}
                          </span>
                          <span className={`badge ${b.jumlah > 0 ? 'bg-success' : 'bg-danger'}`}>
                            Stok: {b.jumlah} {b.satuan || 'Pcs'}
                          </span>
                        </div>

                        <h6 className="fw-bold text-dark mb-1">{b.nama_barang}</h6>
                        <small className="text-muted mb-2">Kode: <code>{b.kode_barang}</code></small>

                        <div className="small text-muted mb-3">
                          <div><i className="bi bi-geo-alt me-1"></i> Lokasi: {b.lokasi}</div>
                          <div><i className="bi bi-info-circle me-1"></i> Kondisi: {b.kondisi}</div>
                        </div>

                        <button 
                          onClick={() => handleOpenPinjamModal(b)} 
                          disabled={b.jumlah <= 0}
                          className="btn btn-info text-white w-100 mt-auto rounded-3 fw-semibold py-2"
                        >
                          <i className="bi bi-hand-index-thumb me-2"></i>
                          {b.jumlah > 0 ? 'Pinjam Barang Ini' : 'Stok Habis'}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 2: RIWAYAT PEMINJAMAN */}
          {activeTab === 'peminjaman' && (
            <div>
              <h6 className="fw-bold mb-3 text-dark">Status Pengajuan & Riwayat Peminjaman</h6>

              {/* History Date Filter Bar with Auto-Reset Harian */}
              <HistoryDateFilterBar 
                filterMode={historyFilterMode}
                setFilterMode={setHistoryFilterMode}
                selectedDate={historyDate}
                setSelectedDate={setHistoryDate}
                selectedMonth={historyMonth}
                setSelectedMonth={setHistoryMonth}
                selectedYear={historyYear}
                setSelectedYear={setHistoryYear}
                totalItemsCount={filteredPeminjamans.length}
                onOpenExportModal={() => { setExportDataType('peminjaman'); setShowExportModal(true); }}
                title="Peminjaman Saya"
              />

              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>No</th>
                      <th>Barang</th>
                      <th>Jumlah Pinjam</th>
                      <th>Tanggal Pinjam</th>
                      <th>Batas Kembali</th>
                      <th>Status Peminjaman</th>
                      <th className="text-end">Aksi Pengembalian</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPeminjamans.length === 0 ? (
                      <tr><td colSpan="7" className="text-center py-4 text-muted">Tidak ada riwayat peminjaman untuk periode ini</td></tr>
                    ) : (
                      filteredPeminjamans.map((p, index) => {
                        const todayStr = new Date().toISOString().split('T')[0];
                        const isOverdue = p.status === 'Disetujui' && p.tanggal_pengembalian && (todayStr > p.tanggal_pengembalian.split(' ')[0]);

                        return (
                          <tr key={p.id}>
                            <td>{index + 1}</td>
                            <td className="fw-bold">{p.barang?.nama_barang || 'Barang'}</td>
                            <td>
                              <span className="badge bg-info text-white fw-bold">
                                {p.jumlah_pinjam || 1} {p.barang?.satuan || 'Pcs'}
                              </span>
                            </td>
                            <td className="small">{p.tanggal_peminjaman}</td>
                            <td className="small">
                              {p.tanggal_pengembalian || '-'}
                              {isOverdue && <span className="badge bg-danger ms-1">Terlambat</span>}
                            </td>
                            <td>
                              <span className={`badge ${
                                isOverdue ? 'bg-danger' :
                                p.status === 'Disetujui' ? 'bg-success' :
                                p.status === 'Menunggu' ? 'bg-warning text-dark' :
                                p.status === 'Menunggu Verifikasi' ? 'bg-info text-dark' :
                                p.status === 'Selesai' ? 'bg-primary' : 'bg-secondary'
                              }`}>
                                {isOverdue ? 'Terlambat Dikembalikan' : (p.status === 'Menunggu Verifikasi' ? 'Menunggu Verifikasi Staff' : p.status)}
                              </span>
                              {p.jam_pengembalian && (
                                <div className="small text-muted mt-1" style={{ fontSize: '11px' }}>
                                  <i className="bi bi-clock me-1 text-primary"></i>Jam Kembalikan: <strong>{p.jam_pengembalian?.includes('WIB') ? p.jam_pengembalian : `${p.jam_pengembalian} WIB`}</strong>
                                </div>
                              )}
                            </td>
                            <td className="text-end">
                              {(p.status === 'Disetujui' || isOverdue) && (
                                <button 
                                  onClick={() => handleOpenReturnModal(p)}
                                  className="btn btn-outline-success btn-sm rounded-2 fw-semibold"
                                  title="Ajukan Pengembalian Mandiri dengan Foto"
                                >
                                  <i className="bi bi-camera me-1"></i> Kembalikan Barang
                                </button>
                              )}
                              {p.status === 'Menunggu Verifikasi' && (
                                <span className="badge bg-light text-info border py-1 px-2">
                                  <i className="bi bi-hourglass-split me-1"></i>Menunggu Verifikasi Staff
                                </span>
                              )}
                              {(p.status === 'Selesai' || p.status === 'Ditolak' || p.status === 'Selesai (Rusak)') && (
                                <span className="badge bg-light text-muted border py-1 px-2">Selesai</span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: RIWAYAT LAPORAN KERUSAKAN */}
          {activeTab === 'laporan' && (
            <div>
              <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                <h6 className="fw-bold m-0 text-dark">Laporan Kerusakan Barang Dibuat</h6>
                <button onClick={handleOpenLaporModal} className="btn btn-danger btn-sm rounded-3">
                  <i className="bi bi-plus-lg me-1"></i> Buat Laporan Kerusakan
                </button>
              </div>

              {/* History Date Filter Bar with Auto-Reset Harian */}
              <HistoryDateFilterBar 
                filterMode={historyFilterMode}
                setFilterMode={setHistoryFilterMode}
                selectedDate={historyDate}
                setSelectedDate={setHistoryDate}
                selectedMonth={historyMonth}
                setSelectedMonth={setHistoryMonth}
                selectedYear={historyYear}
                setSelectedYear={setHistoryYear}
                totalItemsCount={filteredLaporans.length}
                onOpenExportModal={() => { setExportDataType('laporan'); setShowExportModal(true); }}
                title="Laporan Kerusakan"
              />

              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>No</th>
                      <th>Barang</th>
                      <th>Tanggal Laporan</th>
                      <th>Keterangan Kerusakan</th>
                      <th>Status Penanganan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLaporans.length === 0 ? (
                      <tr><td colSpan="5" className="text-center py-4 text-muted">Tidak ada laporan kerusakan untuk periode ini</td></tr>
                    ) : (
                      filteredLaporans.map((l, idx) => (
                        <tr key={l.id}>
                          <td>{idx + 1}</td>
                          <td className="fw-bold">{l.barang?.nama_barang || 'Barang'}</td>
                          <td>{l.tanggal_laporan}</td>
                          <td className="small">{l.keterangan || '-'}</td>
                          <td>
                            <span className={`badge ${
                              l.status === 'Selesai' ? 'bg-success' :
                              l.status === 'Proses' ? 'bg-warning text-dark' : 'bg-danger'
                            }`}>
                              {l.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* Modal Pinjam Barang */}
      {showPinjamModal && selectedBarang && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold">Form Pengajuan Peminjaman</h5>
                <button type="button" className="btn-close" onClick={() => setShowPinjamModal(false)}></button>
              </div>
              <form onSubmit={handleSubmitPinjam}>
                <div className="modal-body">
                  <div className="alert alert-info py-2 small">
                    <strong>{selectedBarang.nama_barang}</strong> (Kode: {selectedBarang.kode_barang}) - Stok Tersedia: <strong>{selectedBarang.jumlah} {selectedBarang.satuan || 'Pcs'}</strong>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-bold">Jumlah Pinjam ({selectedBarang.satuan || 'Pcs'})</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      min="1" 
                      max={selectedBarang.jumlah} 
                      required
                      value={pinjamForm.jumlah_pinjam}
                      onChange={(e) => setPinjamForm({ ...pinjamForm, jumlah_pinjam: parseInt(e.target.value) || 1 })}
                    />
                    <div className="form-text text-muted" style={{ fontSize: '11px' }}>
                      Maksimal peminjaman: {selectedBarang.jumlah} {selectedBarang.satuan || 'Pcs'}
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-bold">Tanggal Peminjaman</label>
                    <input 
                      type="date" 
                      className="form-control" 
                      required
                      value={pinjamForm.tanggal_peminjaman}
                      onChange={(e) => setPinjamForm({ ...pinjamForm, tanggal_peminjaman: e.target.value })}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-bold">Rencana Tanggal Pengembalian</label>
                    <input 
                      type="date" 
                      className="form-control" 
                      required
                      min={pinjamForm.tanggal_peminjaman}
                      value={pinjamForm.tanggal_pengembalian}
                      onChange={(e) => setPinjamForm({ ...pinjamForm, tanggal_pengembalian: e.target.value })}
                    />
                  </div>
                </div>

                <div className="modal-footer border-0 pt-0">
                  <button type="button" className="btn btn-light btn-sm" onClick={() => setShowPinjamModal(false)}>Batal</button>
                  <button type="submit" className="btn btn-info text-white btn-sm px-3">Kirim Pengajuan</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Lapor Kerusakan */}
      {showLaporModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold">Form Laporan Kerusakan Barang</h5>
                <button type="button" className="btn-close" onClick={() => setShowLaporModal(false)}></button>
              </div>
              <form onSubmit={handleSubmitLapor}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label small fw-bold">Pilih Barang Rusak</label>
                    <select 
                      className="form-select" 
                      required
                      value={laporForm.barang_id}
                      onChange={(e) => setLaporForm({ ...laporForm, barang_id: e.target.value })}
                    >
                      <option value="">-- Pilih Barang --</option>
                      {barangs.map(b => (
                        <option key={b.id} value={b.id}>{b.nama_barang} ({b.kode_barang})</option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-bold">Tanggal Laporan</label>
                    <input 
                      type="date" 
                      className="form-control" 
                      required
                      value={laporForm.tanggal_laporan}
                      onChange={(e) => setLaporForm({ ...laporForm, tanggal_laporan: e.target.value })}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-bold">Detail Keterangan Kerusakan</label>
                    <textarea 
                      className="form-control" 
                      rows="3" 
                      required
                      placeholder="Jelaskan kondisi kerusakan barang..."
                      value={laporForm.keterangan}
                      onChange={(e) => setLaporForm({ ...laporForm, keterangan: e.target.value })}
                    ></textarea>
                  </div>
                </div>

                <div className="modal-footer border-0 pt-0">
                  <button type="button" className="btn btn-light btn-sm" onClick={() => setShowLaporModal(false)}>Batal</button>
                  <button type="submit" className="btn btn-danger btn-sm px-3">Kirim Laporan</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Form Ajukan Pengembalian Mandiri */}
      {showReturnModal && selectedPeminjaman && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold">
                  <i className="bi bi-camera text-success me-2"></i>
                  Form Pengembalian Barang
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowReturnModal(false)}></button>
              </div>
              <form onSubmit={handleSubmitReturn}>
                <div className="modal-body">
                  <div className="card bg-light border-0 p-3 mb-3 rounded-3">
                    <div className="fw-bold text-dark">{selectedPeminjaman.barang?.nama_barang}</div>
                    <div className="small text-muted">
                      Jumlah: <strong>{selectedPeminjaman.jumlah_pinjam || 1} {selectedPeminjaman.barang?.satuan || 'Pcs'}</strong>
                    </div>
                  </div>

                  <div className="alert alert-info py-2 px-3 mb-3 small d-flex align-items-center gap-2">
                    <i className="bi bi-clock-history fs-5"></i>
                    <div>
                      <strong>Waktu Otomatis Sistem:</strong><br />
                      {new Date().toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'medium' })} WIB
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-bold">
                      Unggah Foto Kondisi Barang <span className="text-danger">*</span>
                    </label>
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="form-control" 
                      required 
                      onChange={handleImageUpload}
                    />
                    <small className="text-muted d-block mt-1" style={{ fontSize: '11px' }}>Foto fisik barang saat diserahkan/ditaruh di ruang Sarpras</small>
                    
                    {returnForm.foto_pengembalian && (
                      <div className="mt-2 text-center border p-2 rounded bg-light">
                        <img 
                          src={returnForm.foto_pengembalian} 
                          alt="Preview Kondisi Barang" 
                          className="img-fluid rounded" 
                          style={{ maxHeight: '180px', objectFit: 'contain' }} 
                        />
                      </div>
                    )}
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-bold">Catatan Pengembalian / Lokasi Ditaruh</label>
                    <textarea 
                      className="form-control" 
                      rows="3" 
                      placeholder="Contoh: Barang ditaruh di Meja Piket Sarpras dalam keadaan baik dan lengkap..."
                      value={returnForm.catatan_pengembalian}
                      onChange={(e) => setReturnForm({ ...returnForm, catatan_pengembalian: e.target.value })}
                    ></textarea>
                  </div>
                </div>

                <div className="modal-footer border-0 pt-0">
                  <button type="button" className="btn btn-light btn-sm rounded-2" onClick={() => setShowReturnModal(false)}>Batal</button>
                  <button type="submit" className="btn btn-success btn-sm rounded-2 px-3 fw-bold">
                    <i className="bi bi-send me-1"></i> Kirim Pengembalian
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Export CSV Modal */}
      <ExportCSVModal
        show={showExportModal}
        onClose={() => setShowExportModal(false)}
        data={exportDataType === 'peminjaman' ? peminjamans : laporans}
        dataType={exportDataType}
        title={exportDataType === 'peminjaman' ? 'Export Rekap Peminjaman Saya' : 'Export Rekap Laporan Kerusakan'}
      />
    </div>
  );
}

export default UserDashboard;
