import { useState, useEffect, useMemo } from 'react';
import { barangApi, kategoriApi, peminjamanApi, ruanganApi, laporanKerusakanApi, perbaikanApi } from '../../../api/Api';
import ExportCSVModal from './ExportCSVModal';
import HistoryDateFilterBar, { filterHistoryByDate } from './HistoryDateFilterBar';

function AdminSarprasDashboard({ initialTab = 'barang' }) {
  const [activeSubTab, setActiveSubTab] = useState(initialTab);

  useEffect(() => {
    if (initialTab) {
      setActiveSubTab(initialTab);
    }
  }, [initialTab]);

  const [barangs, setBarangs] = useState([]);
  const [kategoris, setKategoris] = useState([]);
  const [ruangans, setRuangans] = useState([]);
  const [peminjamans, setPeminjamans] = useState([]);
  const [laporans, setLaporans] = useState([]);
  const [perbaikans, setPerbaikans] = useState([]);

  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });

  const currentUser = useMemo(() => {
    try {
      const u = localStorage.getItem('user');
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  }, []);

  // Modal BAST & Audit State
  const [showBASTModal, setShowBASTModal] = useState(false);
  const [selectedBASTItem, setSelectedBASTItem] = useState(null);

  const [showAuditModal, setShowAuditModal] = useState(false);
  const [selectedAuditBarang, setSelectedAuditBarang] = useState(null);

  // Modal Export CSV State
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

  // Category & Status Filter State
  const [barangKategoriFilter, setBarangKategoriFilter] = useState('all');
  const [peminjamanStatusFilter, setPeminjamanStatusFilter] = useState('all');

  const filteredBarangs = useMemo(() => {
    return barangs.filter(b => {
      if (barangKategoriFilter === 'all') return true;
      return String(b.kategori_id) === String(barangKategoriFilter);
    });
  }, [barangs, barangKategoriFilter]);

  const getPeminjamanCount = (statusKey) => {
    if (statusKey === 'all') return peminjamans.length;
    return peminjamans.filter(p => p.status === statusKey).length;
  };

  const filteredPeminjamans = useMemo(() => {
    let list = peminjamans;
    if (peminjamanStatusFilter !== 'all') {
      list = list.filter(p => p.status === peminjamanStatusFilter);
    }
    return filterHistoryByDate(list, {
      filterMode: historyFilterMode,
      selectedDate: historyDate,
      selectedMonth: historyMonth,
      selectedYear: historyYear
    });
  }, [peminjamans, peminjamanStatusFilter, historyFilterMode, historyDate, historyMonth, historyYear]);

  // Modal Barang
  const [showBarangModal, setShowBarangModal] = useState(false);
  const [isEditBarang, setIsEditBarang] = useState(false);
  const [editBarangId, setEditBarangId] = useState(null);
  const [barangForm, setBarangForm] = useState({
    kategori_id: '',
    kode_barang: '',
    nama_barang: '',
    jumlah: 1,
    satuan: 'Pcs',
    kondisi: 'Baik',
    lokasi: '',
    tanggal_masuk: new Date().toISOString().split('T')[0]
  });

  // Modal Kategori
  const [showKategoriModal, setShowKategoriModal] = useState(false);
  const [isEditKategori, setIsEditKategori] = useState(false);
  const [editKategoriId, setEditKategoriId] = useState(null);
  const [kategoriName, setKategoriName] = useState('');

  const fetchAllData = async (isInitial = false) => {
    if (isInitial) setLoading(true);
    try {
      const [resB, resK, resP, resR, resL, resPer] = await Promise.all([
        barangApi.getAll(),
        kategoriApi.getAll(),
        peminjamanApi.getAll(),
        ruanganApi.getAll(),
        laporanKerusakanApi.getAll(),
        perbaikanApi.getAll()
      ]);
      setBarangs(Array.isArray(resB.data?.data) ? resB.data.data : Array.isArray(resB.data) ? resB.data : []);
      setKategoris(Array.isArray(resK.data?.data) ? resK.data.data : Array.isArray(resK.data) ? resK.data : []);
      setPeminjamans(Array.isArray(resP.data?.data) ? resP.data.data : Array.isArray(resP.data) ? resP.data : []);
      setRuangans(Array.isArray(resR.data?.data) ? resR.data.data : Array.isArray(resR.data) ? resR.data : []);
      setLaporans(Array.isArray(resL.data?.data) ? resL.data.data : Array.isArray(resL.data) ? resL.data : []);
      setPerbaikans(Array.isArray(resPer.data?.data) ? resPer.data.data : Array.isArray(resPer.data) ? resPer.data : []);
    } catch (err) {
      if (isInitial) showAlert('danger', err.response?.data?.message || 'Gagal memuat data Sarpras.');
    } finally {
      if (isInitial) setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData(true);
    const interval = setInterval(() => {
      if (!document.hidden) {
        fetchAllData(false);
      }
    }, 12000); // Optimized auto refresh interval
    return () => clearInterval(interval);
  }, []);

  const showAlert = (type, message) => {
    setAlert({ show: true, type, message });
    setTimeout(() => setAlert({ show: false, type: '', message: '' }), 4000);
  };

  // --- CRUD BARANG ---
  const handleOpenAddBarang = () => {
    setIsEditBarang(false);
    setEditBarangId(null);
    setBarangForm({
      kategori_id: kategoris[0]?.id || '',
      kode_barang: 'BRG-' + Math.floor(1000 + Math.random() * 9000),
      nama_barang: '',
      jumlah: 1,
      satuan: 'Pcs',
      kondisi: 'Baik',
      lokasi: 'Gudang Utama',
      tanggal_masuk: new Date().toISOString().split('T')[0]
    });
    setShowBarangModal(true);
  };

  const handleOpenEditBarang = (item) => {
    setIsEditBarang(true);
    setEditBarangId(item.id);
    setBarangForm({
      kategori_id: item.kategori_id,
      kode_barang: item.kode_barang,
      nama_barang: item.nama_barang,
      jumlah: item.jumlah,
      satuan: item.satuan || 'Pcs',
      kondisi: item.kondisi,
      lokasi: item.lokasi,
      tanggal_masuk: item.tanggal_masuk
    });
    setShowBarangModal(true);
  };

  const handleSaveBarang = async (e) => {
    e.preventDefault();
    try {
      if (isEditBarang) {
        await barangApi.update(editBarangId, barangForm);
        showAlert('success', 'Barang berhasil diperbarui.');
      } else {
        await barangApi.create(barangForm);
        showAlert('success', 'Barang baru berhasil ditambahkan.');
      }
      setShowBarangModal(false);
      fetchAllData();
    } catch (err) {
      showAlert('danger', err.response?.data?.message || 'Gagal menyimpan data barang.');
    }
  };

  // --- CRUD KATEGORI ---
  const handleOpenAddKategori = () => {
    setIsEditKategori(false);
    setEditKategoriId(null);
    setKategoriName('');
    setShowKategoriModal(true);
  };

  const handleOpenEditKategori = (item) => {
    setIsEditKategori(true);
    setEditKategoriId(item.id);
    setKategoriName(item.name);
    setShowKategoriModal(true);
  };

  const handleSaveKategori = async (e) => {
    e.preventDefault();
    try {
      if (isEditKategori) {
        await kategoriApi.update(editKategoriId, { name: kategoriName });
        showAlert('success', 'Kategori berhasil diperbarui.');
      } else {
        await kategoriApi.create({ name: kategoriName });
        showAlert('success', 'Kategori baru berhasil ditambahkan.');
      }
      setShowKategoriModal(false);
      fetchAllData();
    } catch (err) {
      showAlert('danger', err.response?.data?.message || 'Gagal menyimpan kategori.');
    }
  };

  // Custom Confirm Modal State
  const [confirmModal, setConfirmModal] = useState({ show: false, title: '', message: '', item: null, actionType: '' });

  const handleRequestDeleteBarang = (barangItem) => {
    setConfirmModal({
      show: true,
      title: 'Konfirmasi Hapus Barang',
      message: `Apakah Anda yakin ingin menghapus barang "${barangItem.nama_barang}" (Kode: ${barangItem.kode_barang})?`,
      item: barangItem,
      actionType: 'barang'
    });
  };

  const handleRequestDeleteKategori = (kategoriItem) => {
    setConfirmModal({
      show: true,
      title: 'Konfirmasi Hapus Kategori',
      message: `Apakah Anda yakin ingin menghapus kategori "${kategoriItem.name}"?`,
      item: kategoriItem,
      actionType: 'kategori'
    });
  };

  const handleConfirmDelete = async () => {
    if (!confirmModal.item) return;
    try {
      if (confirmModal.actionType === 'barang') {
        await barangApi.delete(confirmModal.item.id);
        showAlert('success', 'Barang berhasil dihapus.');
      } else if (confirmModal.actionType === 'kategori') {
        await kategoriApi.delete(confirmModal.item.id);
        showAlert('success', 'Kategori berhasil dihapus.');
      }
      fetchAllData();
    } catch (err) {
      showAlert('danger', err.response?.data?.message || 'Gagal menghapus data.');
    } finally {
      setConfirmModal({ show: false, title: '', message: '', item: null, actionType: '' });
    }
  };

  // --- PEMINJAMAN ACTIONS ---
  const handleSetujui = async (id) => {
    try {
      await peminjamanApi.setujui(id);
      showAlert('success', 'Peminjaman disetujui, stok barang otomatis berkurang!');
      fetchAllData();
    } catch (err) {
      showAlert('danger', err.response?.data?.message || 'Gagal menyetujui peminjaman.');
    }
  };

  const handleTolak = async (id) => {
    try {
      await peminjamanApi.tolak(id);
      showAlert('warning', 'Peminjaman telah ditolak.');
      fetchAllData();
    } catch (err) {
      showAlert('danger', err.response?.data?.message || 'Gagal menolak peminjaman.');
    }
  };

  // Verification Modal State
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [selectedVerifyPeminjaman, setSelectedVerifyPeminjaman] = useState(null);

  const handleOpenVerifyModal = (peminjamanItem) => {
    setSelectedVerifyPeminjaman(peminjamanItem);
    setShowVerifyModal(true);
  };

  const handleProcessVerifyReturn = async (kondisi) => {
    if (!selectedVerifyPeminjaman) return;
    try {
      await peminjamanApi.selesai(selectedVerifyPeminjaman.id, { kondisi_pengembalian: kondisi });
      if (kondisi === 'Baik') {
        showAlert('success', 'Pengembalian diverifikasi BAIK. Stok barang bertambah kembali!');
      } else if (kondisi === 'Rusak') {
        showAlert('warning', 'Pengembalian diverifikasi RUSAK. Laporan kerusakan otomatis diteruskan ke Teknisi!');
      } else {
        showAlert('danger', 'Pengembalian dicatat HILANG. Peminjam dicatat bertanggung jawab!');
      }
      setShowVerifyModal(false);
      fetchAllData();
    } catch (err) {
      showAlert('danger', err.response?.data?.message || 'Gagal memverifikasi pengembalian.');
    }
  };

  // Export Laporan CSV Modal Trigger
  const handleOpenExportCSV = (type = 'peminjaman') => {
    setExportDataType(type);
    setShowExportModal(true);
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
          <div className="spinner-border text-primary" role="status"></div>
          <p className="text-muted small mt-2">Memuat data Sarpras...</p>
        </div>
      ) : (
        <>
          {/* TAB 1: INVENTARIS BARANG */}
          {activeSubTab === 'barang' && (
            <div>
              <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                <h6 className="fw-bold m-0">Daftar Inventaris Barang Sekolah</h6>
                <button onClick={handleOpenAddBarang} className="btn btn-primary btn-sm rounded-3">
                  <i className="bi bi-plus-lg me-1"></i> Tambah Barang
                </button>
              </div>

              {/* Bar Filter Kategori Barang - Ringkas & Sederhana */}
              <div className="d-flex align-items-center justify-content-between mb-3 bg-light p-2 rounded-3 border flex-wrap gap-2">
                <div className="d-flex align-items-center gap-2">
                  <span className="small text-muted fw-bold"><i className="bi bi-tags-fill me-1 text-primary"></i>Filter Kategori:</span>
                  <select 
                    value={barangKategoriFilter} 
                    onChange={(e) => setBarangKategoriFilter(e.target.value)}
                    className="form-select form-select-sm border-0 shadow-sm fw-semibold text-dark bg-white"
                    style={{ width: 'auto', minWidth: '200px' }}
                  >
                    <option value="all">Semua Kategori ({barangs.length})</option>
                    {Array.isArray(kategoris) && kategoris.map(k => {
                      const count = barangs.filter(b => String(b.kategori_id) === String(k.id)).length;
                      return (
                        <option key={k.id} value={k.id}>
                          {k.name} ({count})
                        </option>
                      );
                    })}
                  </select>
                </div>
                <span className="badge bg-white text-dark border px-3 py-2 rounded-pill small fw-semibold">
                  {filteredBarangs.length} Barang Ditemukan
                </span>
              </div>

              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>No</th>
                      <th>Kode</th>
                      <th>Nama Barang</th>
                      <th>Kategori</th>
                      <th>Jumlah Stok</th>
                      <th>Kondisi</th>
                      <th>Lokasi</th>
                      <th className="text-end">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBarangs.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="text-center py-4 text-muted">
                          <i className="bi bi-inbox fs-3 d-block mb-1 text-secondary"></i>
                          Tidak ada barang dalam kategori ini
                        </td>
                      </tr>
                    ) : (
                      filteredBarangs.map((b, index) => (
                        <tr key={b.id}>
                          <td>{index + 1}</td>
                          <td><code>{b.kode_barang}</code></td>
                          <td className="fw-bold">{b.nama_barang}</td>
                          <td><span className="badge bg-light text-dark border">{b.kategori?.name || '-'}</span></td>
                          <td>
                            <span className={`badge ${b.jumlah > 0 ? 'bg-success' : 'bg-danger'}`}>
                              {b.jumlah} {b.satuan || 'Pcs'}
                            </span>
                          </td>
                          <td>
                            <span className={`badge ${
                              b.kondisi === 'Baik' ? 'bg-success' :
                              b.kondisi === 'Rusak Ringan' ? 'bg-warning text-dark' : 'bg-danger'
                            }`}>
                              {b.kondisi}
                            </span>
                          </td>
                          <td className="small text-muted">{b.lokasi}</td>
                          <td className="text-end">
                            <div className="d-inline-flex align-items-center justify-content-end gap-1">
                              <button 
                                onClick={() => { setSelectedAuditBarang(b); setShowAuditModal(true); }} 
                                className="btn btn-outline-secondary btn-sm rounded-2 d-inline-flex align-items-center gap-1"
                                title="Audit Riwayat & Timeline Aset"
                              >
                                <i className="bi bi-clock-history"></i> Riwayat
                              </button>
                              <button 
                                onClick={() => handleOpenEditBarang(b)} 
                                className="btn btn-outline-info btn-sm rounded-2"
                                title="Edit Barang"
                              >
                                <i className="bi bi-pencil"></i>
                              </button>
                              <button 
                                onClick={() => handleRequestDeleteBarang(b)} 
                                className="btn btn-outline-danger btn-sm rounded-2"
                                title="Hapus Barang"
                              >
                                <i className="bi bi-trash"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: KATEGORI BARANG */}
          {activeSubTab === 'kategori' && (
            <div>
              <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                <h6 className="fw-bold m-0">Kategori Inventaris</h6>
                <button onClick={handleOpenAddKategori} className="btn btn-primary btn-sm rounded-3">
                  <i className="bi bi-plus-lg me-1"></i> Tambah Kategori
                </button>
              </div>

              <div className="table-responsive w-100">
                <table className="table table-hover align-middle w-100">
                  <thead className="table-light">
                    <tr>
                      <th style={{ width: '80px' }}>No</th>
                      <th>Nama Kategori</th>
                      <th className="text-end" style={{ width: '120px' }}>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {!Array.isArray(kategoris) || kategoris.length === 0 ? (
                      <tr><td colSpan="3" className="text-center py-4 text-muted">Belum ada kategori</td></tr>
                    ) : (
                      (Array.isArray(kategoris) ? kategoris : []).map((k, idx) => (
                        <tr key={k.id}>
                          <td>{idx + 1}</td>
                          <td className="fw-bold text-dark">{k.name}</td>
                          <td className="text-end">
                            <div className="d-inline-flex align-items-center justify-content-end gap-1">
                              <button 
                                onClick={() => handleOpenEditKategori(k)} 
                                className="btn btn-outline-info btn-sm rounded-2"
                                title="Edit Kategori"
                              >
                                <i className="bi bi-pencil"></i>
                              </button>
                              <button 
                                onClick={() => handleRequestDeleteKategori(k)} 
                                className="btn btn-outline-danger btn-sm rounded-2"
                                title="Hapus Kategori"
                              >
                                <i className="bi bi-trash"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: PERSETUJUAN PEMINJAMAN */}
          {activeSubTab === 'peminjaman' && (
            <div>
              <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                <div>
                  <h6 className="fw-bold m-0">Kelola Persetujuan & Verifikasi Pengembalian</h6>
                  <small className="text-muted">Setujui pinjaman baru & verifikasi fisik foto/jam pengembalian dari peminjam</small>
                </div>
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
                totalItemsCount={filteredPeminjamans.length}
                onOpenExportModal={() => handleOpenExportCSV('peminjaman')}
                title="Peminjaman"
              />

              {/* Bar Filter Status Peminjaman - Ringkas & Sederhana */}
              <div className="d-flex align-items-center justify-content-between mb-3 bg-light p-2 rounded-3 border flex-wrap gap-2">
                <div className="d-flex align-items-center gap-2">
                  <span className="small text-muted fw-bold"><i className="bi bi-funnel-fill me-1 text-primary"></i>Filter Status:</span>
                  <select 
                    value={peminjamanStatusFilter} 
                    onChange={(e) => setPeminjamanStatusFilter(e.target.value)}
                    className="form-select form-select-sm border-0 shadow-sm fw-semibold text-dark bg-white"
                    style={{ width: 'auto', minWidth: '220px' }}
                  >
                    <option value="all">Semua Status ({getPeminjamanCount('all')})</option>
                    <option value="Menunggu">Menunggu Persetujuan ({getPeminjamanCount('Menunggu')})</option>
                    <option value="Disetujui">Disetujui / Diterima ({getPeminjamanCount('Disetujui')})</option>
                    <option value="Menunggu Verifikasi">Menunggu Verifikasi Pengembalian ({getPeminjamanCount('Menunggu Verifikasi')})</option>
                    <option value="Ditolak">Ditolak ({getPeminjamanCount('Ditolak')})</option>
                    <option value="Selesai">Selesai (Dikembalikan) ({getPeminjamanCount('Selesai')})</option>
                  </select>
                </div>
                <span className="badge bg-white text-dark border px-3 py-2 rounded-pill small fw-semibold">
                  {filteredPeminjamans.length} Transaksi Ditemukan
                </span>
              </div>

              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>No</th>
                      <th>Peminjam</th>
                      <th>Barang</th>
                      <th>Jumlah Pinjam</th>
                      <th>Tgl Pinjam</th>
                      <th>Batas Kembali</th>
                      <th>Status & Jam Pengembalian</th>
                      <th className="text-end">Tindakan Admin</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPeminjamans.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="text-center py-4 text-muted">
                          <i className="bi bi-inbox fs-3 d-block mb-1 text-secondary"></i>
                          Tidak ada data peminjaman {peminjamanStatusFilter !== 'all' ? `dengan status "${peminjamanStatusFilter}"` : ''}
                        </td>
                      </tr>
                    ) : (
                      filteredPeminjamans.map((p, index) => {
                        const todayStr = new Date().toISOString().split('T')[0];
                        const isOverdue = p.status === 'Disetujui' && p.tanggal_pengembalian && (todayStr > p.tanggal_pengembalian.split(' ')[0]);

                        return (
                          <tr key={p.id}>
                            <td>{index + 1}</td>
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
                              <div className="fw-bold">{p.barang?.nama_barang || 'Barang'}</div>
                              <small className="text-muted"><code>{p.barang?.kode_barang}</code></small>
                            </td>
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
                                p.status === 'Selesai' ? 'bg-primary' :
                                p.status === 'Selesai (Rusak)' ? 'bg-secondary' : 'bg-danger'
                              }`}>
                                {isOverdue ? 'Terlambat Dikembalikan' : p.status}
                              </span>
                              {p.jam_pengembalian && (
                                <div className="small text-muted mt-1" style={{ fontSize: '11px' }}>
                                  <i className="bi bi-clock me-1 text-primary"></i>Jam Kembalikan: <strong>{p.jam_pengembalian?.includes('WIB') ? p.jam_pengembalian : `${p.jam_pengembalian} WIB`}</strong>
                                </div>
                              )}
                            </td>
                            <td className="text-end">
                              <div className="d-inline-flex align-items-center justify-content-end gap-1">
                                {p.status === 'Menunggu' && (
                                  <>
                                    <button 
                                      onClick={() => handleSetujui(p.id)} 
                                      className="btn btn-success btn-sm rounded-2 d-inline-flex align-items-center gap-1"
                                      title="Setujui Peminjaman"
                                    >
                                      <i className="bi bi-check-lg"></i> Setujui
                                    </button>
                                    <button 
                                      onClick={() => handleTolak(p.id)} 
                                      className="btn btn-outline-danger btn-sm rounded-2 d-inline-flex align-items-center gap-1"
                                      title="Tolak Peminjaman"
                                    >
                                      <i className="bi bi-x-lg"></i> Tolak
                                    </button>
                                  </>
                                )}

                                {p.status === 'Disetujui' && !p.foto_pengembalian && (
                                  <span 
                                    className={`badge border rounded-2 py-1.5 px-2 d-inline-flex align-items-center ${
                                      isOverdue ? 'bg-danger bg-opacity-10 text-danger border-danger border-opacity-25' : 'bg-warning bg-opacity-10 text-dark border-warning border-opacity-25'
                                    }`}
                                    title={isOverdue ? 'Menunggu pengembalian barang (Terlambat)' : 'Menunggu pengembalian barang dari peminjam'}
                                  >
                                    <i className={`bi ${isOverdue ? 'bi-exclamation-triangle-fill text-danger' : 'bi-hourglass-split text-warning'} fs-6 me-1`}></i>
                                    <span className="small">{isOverdue ? 'Telat' : 'Dipinjam'}</span>
                                  </span>
                                )}

                                {(p.status === 'Menunggu Verifikasi' || (p.status === 'Disetujui' && p.foto_pengembalian)) && (
                                  <button 
                                    onClick={() => handleOpenVerifyModal(p)} 
                                    className="btn btn-primary btn-sm rounded-2 d-inline-flex align-items-center gap-1"
                                    title="Verifikasi Foto & Inspeksi Pengembalian"
                                  >
                                    <i className="bi bi-shield-check"></i> Verifikasi Pengembalian
                                  </button>
                                )}

                                {(p.status === 'Disetujui' || p.status === 'Menunggu Verifikasi' || p.status === 'Selesai' || isOverdue) && (
                                  <button 
                                    onClick={() => { setSelectedBASTItem(p); setShowBASTModal(true); }}
                                    className="btn btn-outline-dark btn-sm rounded-2 d-inline-flex align-items-center gap-1"
                                    title="Cetak Berita Acara (BAST) / Surat Jalan Peminjaman"
                                  >
                                    <i className="bi bi-printer"></i> BAST
                                  </button>
                                )}

                                {(p.status === 'Selesai' || p.status === 'Ditolak' || p.status === 'Selesai (Rusak)' || p.status === 'Hilang') && p.status !== 'Selesai' && (
                                  <span className="badge bg-light text-muted border rounded-2 py-1 px-2">Selesai</span>
                                )}
                              </div>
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
        </>
      )}

      {/* Modal Form Barang */}
      {showBarangModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold">{isEditBarang ? 'Edit Barang' : 'Tambah Barang'}</h5>
                <button type="button" className="btn-close" onClick={() => setShowBarangModal(false)}></button>
              </div>
              <form onSubmit={handleSaveBarang}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label small fw-bold">Kategori</label>
                    <select 
                      className="form-select" 
                      required 
                      value={barangForm.kategori_id}
                      onChange={(e) => setBarangForm({ ...barangForm, kategori_id: e.target.value })}
                    >
                      <option value="">-- Pilih Kategori --</option>
                      {kategoris.map(k => (
                        <option key={k.id} value={k.id}>{k.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="row">
                    <div className="col-4 mb-3">
                      <label className="form-label small fw-bold">Kode Barang</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        required 
                        value={barangForm.kode_barang}
                        onChange={(e) => setBarangForm({ ...barangForm, kode_barang: e.target.value })}
                      />
                    </div>
                    <div className="col-4 mb-3">
                      <label className="form-label small fw-bold">Jumlah Stok</label>
                      <input 
                        type="number" 
                        className="form-control" 
                        min="0" 
                        required 
                        value={barangForm.jumlah}
                        onChange={(e) => setBarangForm({ ...barangForm, jumlah: parseInt(e.target.value) || 0 })}
                      />
                    </div>
                    <div className="col-4 mb-3">
                      <label className="form-label small fw-bold">Satuan Barang</label>
                      <select 
                        className="form-select"
                        value={barangForm.satuan}
                        onChange={(e) => setBarangForm({ ...barangForm, satuan: e.target.value })}
                      >
                        <option value="Pcs">Pcs</option>
                        <option value="Unit">Unit</option>
                        <option value="Pack">Pack</option>
                        <option value="Set">Set</option>
                        <option value="Box">Box</option>
                        <option value="Roll">Roll</option>
                        <option value="Buah">Buah</option>
                        <option value="Meter">Meter</option>
                        <option value="Stel">Stel</option>
                        <option value="Rim">Rim</option>
                      </select>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-bold">Nama Barang</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      required 
                      value={barangForm.nama_barang}
                      onChange={(e) => setBarangForm({ ...barangForm, nama_barang: e.target.value })}
                    />
                  </div>

                  <div className="row">
                    <div className="col-6 mb-3">
                      <label className="form-label small fw-bold">Kondisi</label>
                      <select 
                        className="form-select" 
                        value={barangForm.kondisi}
                        onChange={(e) => setBarangForm({ ...barangForm, kondisi: e.target.value })}
                      >
                        <option value="Baik">Baik</option>
                        <option value="Rusak Ringan">Rusak Ringan</option>
                        <option value="Rusak Berat">Rusak Berat</option>
                        <option value="Hilang">Hilang</option>
                      </select>
                    </div>

                    <div className="col-6 mb-3">
                      <label className="form-label small fw-bold">Lokasi</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        required 
                        value={barangForm.lokasi}
                        onChange={(e) => setBarangForm({ ...barangForm, lokasi: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div className="modal-footer border-0 pt-0">
                  <button type="button" className="btn btn-light btn-sm" onClick={() => setShowBarangModal(false)}>Batal</button>
                  <button type="submit" className="btn btn-primary btn-sm px-3">Simpan</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Form Kategori */}
      {showKategoriModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold">{isEditKategori ? 'Edit Kategori' : 'Tambah Kategori'}</h5>
                <button type="button" className="btn-close" onClick={() => setShowKategoriModal(false)}></button>
              </div>
              <form onSubmit={handleSaveKategori}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label small fw-bold">Nama Kategori</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      required 
                      value={kategoriName}
                      onChange={(e) => setKategoriName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="modal-footer border-0 pt-0">
                  <button type="button" className="btn btn-light btn-sm" onClick={() => setShowKategoriModal(false)}>Batal</button>
                  <button type="submit" className="btn btn-primary btn-sm px-3">Simpan</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Custom Frontend Delete Confirm Modal */}
      {confirmModal.show && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow-lg p-3">
              <div className="modal-body text-center p-4">
                <div className="text-danger mb-3">
                  <i className="bi bi-exclamation-triangle-fill display-4"></i>
                </div>
                <h5 className="fw-bold text-dark mb-2">{confirmModal.title}</h5>
                <p className="text-muted small mb-4">{confirmModal.message}</p>
                <div className="d-flex justify-content-center gap-3">
                  <button 
                    type="button" 
                    className="btn btn-light rounded-3 px-4 fw-semibold"
                    onClick={() => setConfirmModal({ show: false, title: '', message: '', item: null, actionType: '' })}
                  >
                    Batal
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-danger rounded-3 px-4 fw-semibold"
                    onClick={handleConfirmDelete}
                  >
                    Ya, Hapus Data
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Verifikasi & Inspeksi Pengembalian Barang (Staff/Admin) */}
      {showVerifyModal && selectedVerifyPeminjaman && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1060 }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content rounded-4 border-0 shadow-lg">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold text-dark">
                  <i className="bi bi-shield-check text-primary me-2"></i>
                  Verifikasi & Inspeksi Pengembalian Barang
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowVerifyModal(false)}></button>
              </div>
              <div className="modal-body p-4">
                <div className="row g-3 mb-4">
                  <div className="col-12 col-md-6">
                    <div className="card bg-light border-0 p-3 rounded-3 h-100">
                      <h6 className="fw-bold text-dark mb-2"><i className="bi bi-person me-2 text-primary"></i>Data Peminjam</h6>
                      <div className="small text-muted mb-1">Nama: <strong className="text-dark">{selectedVerifyPeminjaman.user?.name}</strong></div>
                      <div className="small text-muted mb-1">Username: <code>@{selectedVerifyPeminjaman.user?.username}</code></div>
                      {selectedVerifyPeminjaman.user?.role === 'siswa' && (
                        <div className="small text-muted">Kelas: <strong className="text-primary">{selectedVerifyPeminjaman.user?.kelas || '-'}</strong></div>
                      )}
                    </div>
                  </div>

                  <div className="col-12 col-md-6">
                    <div className="card bg-light border-0 p-3 rounded-3 h-100">
                      <h6 className="fw-bold text-dark mb-2"><i className="bi bi-box-seam me-2 text-primary"></i>Detail Barang</h6>
                      <div className="small text-muted mb-1">Barang: <strong className="text-dark">{selectedVerifyPeminjaman.barang?.nama_barang}</strong></div>
                      <div className="small text-muted mb-1">Kode: <code>{selectedVerifyPeminjaman.barang?.kode_barang}</code></div>
                      <div className="small text-muted">Kuantitas: <span className="badge bg-info text-white">{selectedVerifyPeminjaman.jumlah_pinjam || 1} {selectedVerifyPeminjaman.barang?.satuan || 'Pcs'}</span></div>
                    </div>
                  </div>
                </div>

                <div className="border rounded-3 p-3 bg-white mb-4 shadow-sm">
                  <div className="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
                    <h6 className="fw-bold text-dark m-0">
                      <i className="bi bi-camera-fill me-2 text-success"></i>
                      Foto Bukti Fisik & Catatan Pengembalian
                    </h6>
                    <span className="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 px-2.5 py-1.5 small fw-semibold">
                      <i className="bi bi-clock-history me-1"></i>
                      {selectedVerifyPeminjaman.jam_pengembalian?.includes('WIB') ? selectedVerifyPeminjaman.jam_pengembalian : `${selectedVerifyPeminjaman.jam_pengembalian || '-'} WIB`}
                    </span>
                  </div>
                  
                  <div className="row g-3 align-items-center">
                    <div className="col-12 col-md-6 text-center">
                      {selectedVerifyPeminjaman.foto_pengembalian ? (
                        <div className="position-relative">
                          <img 
                            src={selectedVerifyPeminjaman.foto_pengembalian} 
                            alt="Foto Pengembalian Siswa" 
                            className="img-fluid rounded-3 border shadow-sm cursor-pointer"
                            style={{ maxHeight: '240px', objectFit: 'cover', width: '100%' }} 
                            onClick={() => window.open(selectedVerifyPeminjaman.foto_pengembalian, '_blank')}
                          />
                          <small className="text-muted d-block mt-1" style={{ fontSize: '11px' }}>
                            <i className="bi bi-zoom-in me-1 text-primary"></i>Klik foto untuk membuka resolusi penuh
                          </small>
                        </div>
                      ) : (
                        <div className="p-4 bg-light text-muted rounded-3 border text-center">
                          <i className="bi bi-image fs-1 d-block mb-1 text-secondary"></i>
                          Belum ada foto pengembalian dari siswa
                        </div>
                      )}
                    </div>

                    <div className="col-12 col-md-6">
                      <div className="bg-light p-3 rounded-3 border">
                        <span className="small text-muted fw-bold d-block mb-1">
                          <i className="bi bi-chat-left-text me-1 text-primary"></i>Catatan Pengembalian Siswa:
                        </span>
                        <p className="m-0 text-dark fw-semibold fst-italic bg-white p-2.5 rounded border small">
                          "{selectedVerifyPeminjaman.catatan_pengembalian || 'Tidak ada catatan khusus dari peminjam'}"
                        </p>
                      </div>

                      <div className="mt-2 text-muted small">
                        <i className="bi bi-info-circle me-1 text-info"></i>
                        Silahkan periksa keutuhan barang pada foto di samping sebelum menentukan status kelayakan.
                      </div>
                    </div>
                  </div>
                </div>

                <div className="text-center">
                  <h6 className="fw-bold text-dark mb-3">Hasil Inspeksi Fisik Staff: Pilih Status Akhir Barang</h6>
                  <div className="d-flex justify-content-center flex-wrap gap-2">
                    <button 
                      type="button" 
                      onClick={() => handleProcessVerifyReturn('Baik')}
                      className="btn btn-success rounded-3 px-3 py-2 fw-bold d-flex align-items-center gap-2"
                    >
                      <i className="bi bi-check-circle-fill fs-5"></i>
                      <div>
                        <div>Kondisi BAIK</div>
                        <small className="fw-normal d-block" style={{ fontSize: '10px' }}>(Stok Bertambah Kembali)</small>
                      </div>
                    </button>

                    <button 
                      type="button" 
                      onClick={() => handleProcessVerifyReturn('Rusak')}
                      className="btn btn-warning text-dark rounded-3 px-3 py-2 fw-bold d-flex align-items-center gap-2"
                    >
                      <i className="bi bi-exclamation-triangle-fill fs-5"></i>
                      <div>
                        <div>Kondisi RUSAK</div>
                        <small className="fw-normal d-block" style={{ fontSize: '10px' }}>(Terbitkan Laporan Teknisi)</small>
                      </div>
                    </button>

                    <button 
                      type="button" 
                      onClick={() => handleProcessVerifyReturn('Hilang')}
                      className="btn btn-danger rounded-3 px-3 py-2 fw-bold d-flex align-items-center gap-2"
                    >
                      <i className="bi bi-x-circle-fill fs-5"></i>
                      <div>
                        <div>Barang HILANG</div>
                        <small className="fw-normal d-block" style={{ fontSize: '10px' }}>(Peminjam Bertanggung Jawab)</small>
                      </div>
                    </button>
                  </div>
                </div>
              </div>

              <div className="modal-footer border-0 pt-0">
                <button type="button" className="btn btn-light btn-sm rounded-2" onClick={() => setShowVerifyModal(false)}>Batal</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal BAST (Berita Acara Serah Terima) Peminjaman Printable */}
      {showBASTModal && selectedBASTItem && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 1070 }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content rounded-4 border-0 shadow-lg p-3">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold text-dark d-print-none">
                  <i className="bi bi-file-earmark-pdf text-danger me-2"></i>
                  Berita Acara Serah Terima (BAST) Peminjaman
                </h5>
                <button type="button" className="btn-close d-print-none" onClick={() => setShowBASTModal(false)}></button>
              </div>

              <div className="modal-body p-4 bg-white" id="bast-print-area">
                {/* Kop Surat Sekolah */}
                <div className="text-center pb-3 mb-3 border-bottom border-2 border-dark">
                  <h6 className="fw-bold text-uppercase m-0">PEMERINTAH PROVINSI DKI JAKARTA</h6>
                  <h5 className="fw-bold text-uppercase m-0">DINAS PENDIDIKAN - SMK NEGERI 17 JAKARTA</h5>
                  <small className="text-muted">Jl. Lane No. 17, Telp: (021) 1234567 | Website: smkn17.sch.id | Email: info@smkn17.sch.id</small>
                </div>

                <div className="text-center my-3">
                  <h6 className="fw-bold text-decoration-underline m-0">BERITA ACARA SERAH TERIMA PEMINJAMAN SARPRAS</h6>
                  <small className="text-muted">Nomor: BAST/SARPRAS/2026/07/{selectedBASTItem.id}</small>
                </div>

                <p className="small text-dark mb-3">
                  Pada hari ini, <strong>{new Date().toLocaleDateString('id-ID', { dateStyle: 'full' })}</strong>, telah disepakati serah terima barang sarana dan prasarana sekolah antara pihak-pihak berikut:
                </p>

                <div className="table-responsive mb-3">
                  <table className="table table-bordered table-sm align-middle small">
                    <tbody>
                      <tr>
                        <td width="30%" className="bg-light fw-bold">Nama Peminjam</td>
                        <td>{selectedBASTItem.user?.name} (@{selectedBASTItem.user?.username})</td>
                      </tr>
                      {selectedBASTItem.user?.role === 'siswa' && (
                        <tr>
                          <td className="bg-light fw-bold">Kelas / Role</td>
                          <td>Kelas {selectedBASTItem.user?.kelas || '-'} ({selectedBASTItem.user?.role})</td>
                        </tr>
                      )}
                      <tr>
                        <td className="bg-light fw-bold">Nama Barang Dipinjam</td>
                        <td><strong>{selectedBASTItem.barang?.nama_barang}</strong> (Kode: <code>{selectedBASTItem.barang?.kode_barang}</code>)</td>
                      </tr>
                      <tr>
                        <td className="bg-light fw-bold">Jumlah Peminjaman</td>
                        <td>{selectedBASTItem.jumlah_pinjam || 1} {selectedBASTItem.barang?.satuan || 'Pcs'}</td>
                      </tr>
                      <tr>
                        <td className="bg-light fw-bold">Tanggal Peminjaman</td>
                        <td>{selectedBASTItem.tanggal_peminjaman}</td>
                      </tr>
                      <tr>
                        <td className="bg-light fw-bold">Batas Pengembalian</td>
                        <td>{selectedBASTItem.tanggal_pengembalian || '-'}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="alert alert-light border small text-muted mb-4">
                  <strong>Ketentuan Peminjam:</strong> Peminjam bertanggung jawab penuh atas keutuhan dan kebersihan barang selama jangka waktu peminjaman. Apabila terjadi kerusakan atau kehilangan, peminjam bersedia mengganti sesuai prosedur sekolah.
                </div>

                {/* Tanda Tangan */}
                <div className="row text-center mt-4 pt-3 small">
                  <div className="col-4">
                    <div>Peminjam,</div>
                    <div style={{ height: '50px' }}></div>
                    <div className="fw-bold text-decoration-underline">{selectedBASTItem.user?.name}</div>
                  </div>
                  <div className="col-4">
                    <div>Petugas Sarpras,</div>
                    <div style={{ height: '50px' }}></div>
                    <div className="fw-bold text-decoration-underline">
                      {currentUser?.role === 'staff' ? currentUser.name : 'Staff Sarpras'}
                    </div>
                  </div>
                  <div className="col-4">
                    <div>Mengetahui,<br />Kepala Sarpras</div>
                    <div style={{ height: '50px' }}></div>
                    <div className="fw-bold text-decoration-underline">
                      {(currentUser?.role === 'admin_sarpras' || currentUser?.role === 'superadmin') ? (currentUser.name || 'Bu Nila') : 'Bu Nila'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="modal-footer border-0 pt-0 d-print-none">
                <button type="button" className="btn btn-light btn-sm rounded-2" onClick={() => setShowBASTModal(false)}>Tutup</button>
                <button type="button" className="btn btn-dark btn-sm rounded-2 px-3 fw-bold" onClick={() => window.print()}>
                  <i className="bi bi-printer me-1"></i> Cetak / Save PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Audit Riwayat Timeline Aset */}
      {showAuditModal && selectedAuditBarang && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1070 }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content rounded-4 border-0 shadow-lg">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold text-dark">
                  <i className="bi bi-clock-history text-info me-2"></i>
                  Audit Riwayat Lifecycle Aset: {selectedAuditBarang.nama_barang}
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowAuditModal(false)}></button>
              </div>
              <div className="modal-body p-4">
                <div className="card bg-light border-0 p-3 mb-4 rounded-3">
                  <div className="row g-2 small">
                    <div className="col-6 col-md-3">Kode: <code>{selectedAuditBarang.kode_barang}</code></div>
                    <div className="col-6 col-md-3">Stok: <strong>{selectedAuditBarang.jumlah} {selectedAuditBarang.satuan || 'Pcs'}</strong></div>
                    <div className="col-6 col-md-3">Kondisi: <span className="badge bg-success">{selectedAuditBarang.kondisi}</span></div>
                    <div className="col-6 col-md-3">Lokasi: <strong>{selectedAuditBarang.ruangan?.nama_ruang || selectedAuditBarang.lokasi}</strong></div>
                  </div>
                </div>

                <h6 className="fw-bold text-dark mb-3">Timeline Rekapitulasi Penggunaan & Perbaikan</h6>
                
                <div className="list-group list-group-flush border rounded-3 overflow-hidden">
                  <div className="list-group-item bg-light-subtle small py-2 fw-bold text-uppercase text-muted">
                    <i className="bi bi-box-arrow-in-right me-1"></i> Tanggal Pendaftaran Inventaris: {selectedAuditBarang.tanggal_masuk}
                  </div>

                  {peminjamans.filter(p => p.barang_id === selectedAuditBarang.id).length === 0 ? (
                    <div className="list-group-item text-muted small py-3 text-center">Belum ada riwayat peminjaman untuk barang ini</div>
                  ) : (
                    peminjamans.filter(p => p.barang_id === selectedAuditBarang.id).map(p => (
                      <div key={p.id} className="list-group-item small d-flex justify-content-between align-items-center">
                        <div>
                          <i className="bi bi-person-check text-primary me-2"></i>
                          Dipinjam oleh <strong>{p.user?.name}</strong> ({p.jumlah_pinjam} {selectedAuditBarang.satuan || 'Pcs'})
                          <div className="text-muted extra-small">Tgl: {p.tanggal_peminjaman} s/d {p.tanggal_pengembalian || '-'}</div>
                        </div>
                        <span className={`badge ${p.status === 'Selesai' ? 'bg-success' : 'bg-info text-dark'}`}>
                          {p.status}
                        </span>
                      </div>
                    ))
                  )}

                  {laporans.filter(l => l.barang_id === selectedAuditBarang.id).map(l => (
                    <div key={l.id} className="list-group-item small d-flex justify-content-between align-items-center bg-danger-subtle">
                      <div>
                        <i className="bi bi-tools text-danger me-2"></i>
                        Laporan Kerusakan oleh <strong>{l.user?.name}</strong>: "{l.keterangan}"
                      </div>
                      <span className="badge bg-danger">Kerusakan Detected</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="modal-footer border-0 pt-0">
                <button type="button" className="btn btn-light btn-sm rounded-2" onClick={() => setShowAuditModal(false)}>Tutup Audit</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Export CSV Modal */}
      <ExportCSVModal
        show={showExportModal}
        onClose={() => setShowExportModal(false)}
        data={exportDataType === 'peminjaman' ? peminjamans : barangs}
        dataType={exportDataType}
        title={exportDataType === 'peminjaman' ? 'Export Rekap Peminjaman CSV' : 'Export Rekap Inventaris Barang CSV'}
      />
    </div>
  );
}

export default AdminSarprasDashboard;
