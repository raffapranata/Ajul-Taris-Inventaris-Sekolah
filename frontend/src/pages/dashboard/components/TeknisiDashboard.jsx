import { useState, useEffect, useMemo } from 'react';
import { laporanKerusakanApi, perbaikanApi } from '../../../api/Api';
import ExportCSVModal from './ExportCSVModal';
import HistoryDateFilterBar, { filterHistoryByDate } from './HistoryDateFilterBar';

function TeknisiDashboard({ initialTab = 'masuk' }) {
  const [activeSubTab, setActiveSubTab] = useState(initialTab);

  useEffect(() => {
    if (initialTab) {
      setActiveSubTab(initialTab);
    }
  }, [initialTab]);

  const [laporans, setLaporans] = useState([]);
  const [perbaikans, setPerbaikans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });

  // Export CSV Modal State
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportDataType, setExportDataType] = useState('perbaikan');

  // History Date Filter State (Default 'hari' for Auto-Reset Harian)
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const currentMonthStr = useMemo(() => new Date().toISOString().slice(0, 7), []);
  const currentYearStr = useMemo(() => String(new Date().getFullYear()), []);

  const [historyFilterMode, setHistoryFilterMode] = useState('hari');
  const [historyDate, setHistoryDate] = useState(todayStr);
  const [historyMonth, setHistoryMonth] = useState(currentMonthStr);
  const [historyYear, setHistoryYear] = useState(currentYearStr);

  // Status Filter States
  const [laporanStatusFilter, setLaporanStatusFilter] = useState('all');
  const [perbaikanStatusFilter, setPerbaikanStatusFilter] = useState('all');

  const filteredLaporans = useMemo(() => {
    let list = laporans;
    if (laporanStatusFilter !== 'all') {
      list = list.filter(l => l.status === laporanStatusFilter);
    }
    return filterHistoryByDate(list, {
      filterMode: historyFilterMode,
      selectedDate: historyDate,
      selectedMonth: historyMonth,
      selectedYear: historyYear
    });
  }, [laporans, laporanStatusFilter, historyFilterMode, historyDate, historyMonth, historyYear]);

  const filteredPerbaikans = useMemo(() => {
    let list = perbaikans;
    if (perbaikanStatusFilter !== 'all') {
      list = list.filter(p => p.status === perbaikanStatusFilter);
    }
    return filterHistoryByDate(list, {
      filterMode: historyFilterMode,
      selectedDate: historyDate,
      selectedMonth: historyMonth,
      selectedYear: historyYear
    });
  }, [perbaikans, perbaikanStatusFilter, historyFilterMode, historyDate, historyMonth, historyYear]);

  // Modal Perbaikan
  const [showModal, setShowModal] = useState(false);
  const [selectedLaporanId, setSelectedLaporanId] = useState('');
  const [formData, setFormData] = useState({
    laporankerusakan_id: '',
    tanggal_perbaikan: new Date().toISOString().split('T')[0],
    tanggal_selesai: '',
    keterangan: '',
    status: 'Proses'
  });

  const fetchData = async (isInitial = false) => {
    if (isInitial) setLoading(true);
    try {
      const [resL, resP] = await Promise.all([
        laporanKerusakanApi.getAll(),
        perbaikanApi.getAll()
      ]);
      setLaporans(resL.data?.data || []);
      setPerbaikans(resP.data?.data || []);
    } catch (err) {
      if (isInitial) showAlert('danger', err.response?.data?.message || 'Gagal memuat data perbaikan.');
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

  const handleOpenAddPerbaikan = (laporanItem) => {
    setSelectedLaporanId(laporanItem ? laporanItem.id : '');
    setFormData({
      laporankerusakan_id: laporanItem ? laporanItem.id : (laporans[0]?.id || ''),
      tanggal_perbaikan: new Date().toISOString().split('T')[0],
      tanggal_selesai: '',
      keterangan: '',
      status: 'Proses'
    });
    setShowModal(true);
  };

  const handleSavePerbaikan = async (e) => {
    e.preventDefault();
    try {
      await perbaikanApi.create(formData);
      showAlert('success', 'Tindakan perbaikan berhasil dicatat!');
      setShowModal(false);
      fetchData();
    } catch (err) {
      showAlert('danger', err.response?.data?.message || 'Gagal menyimpan perbaikan.');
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
          <div className="spinner-border text-warning" role="status"></div>
          <p className="text-muted small mt-2">Memuat data perbaikan...</p>
        </div>
      ) : (
        <>
          {/* PAGE 1: MENU TINDAKAN PERBAIKAN (Laporan Kerusakan Masuk) */}
          {activeSubTab === 'masuk' && (
            <div>
              <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                <div>
                  <h5 className="fw-bold m-0 text-dark">
                    <i className="bi bi-exclamation-triangle-fill text-danger me-2"></i> Laporan Kerusakan Masuk
                  </h5>
                  <p className="text-muted small m-0">Daftar laporan kerusakan barang dari pengguna yang perlu ditindaklanjuti Teknisi</p>
                </div>

                <button onClick={() => handleOpenAddPerbaikan(null)} className="btn btn-warning btn-sm rounded-3 px-3 fw-semibold">
                  <i className="bi bi-plus-lg me-1"></i> Catat Perbaikan Baru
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
                title="Laporan Masuk"
              />

              {/* Status Filter Bar - Ringkas & Sederhana */}
              <div className="d-flex align-items-center justify-content-between mb-3 bg-light p-2 rounded-3 border flex-wrap gap-2">
                <div className="d-flex align-items-center gap-2">
                  <span className="small text-muted fw-bold"><i className="bi bi-funnel-fill me-1 text-danger"></i>Filter Status Laporan:</span>
                  <select 
                    value={laporanStatusFilter} 
                    onChange={(e) => setLaporanStatusFilter(e.target.value)}
                    className="form-select form-select-sm border-0 shadow-sm fw-semibold text-dark bg-white"
                    style={{ width: 'auto', minWidth: '200px' }}
                  >
                    <option value="all">Semua Laporan ({laporans.length})</option>
                    <option value="Menunggu">Menunggu Penanganan ({laporans.filter(l => l.status === 'Menunggu').length})</option>
                    <option value="Proses">Sedang Diprosesi ({laporans.filter(l => l.status === 'Proses').length})</option>
                    <option value="Selesai">Selesai ({laporans.filter(l => l.status === 'Selesai').length})</option>
                  </select>
                </div>
                <span className="badge bg-white text-dark border px-3 py-2 rounded-pill small fw-semibold">
                  {filteredLaporans.length} Laporan Ditemukan
                </span>
              </div>

              <div className="table-responsive">
                <table className="table table-hover align-middle bg-white rounded-3">
                  <thead className="table-light">
                    <tr>
                      <th>No</th>
                      <th>Kode & Barang</th>
                      <th>Pelapor</th>
                      <th>Keterangan Kerusakan</th>
                      <th>Status Laporan</th>
                      <th className="text-end">Aksi Teknisi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLaporans.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center py-4 text-muted">
                          <i className="bi bi-inbox fs-3 d-block mb-1 text-secondary"></i>
                          Tidak ada laporan kerusakan {laporanStatusFilter !== 'all' ? `dengan status "${laporanStatusFilter}"` : ''}
                        </td>
                      </tr>
                    ) : (
                      filteredLaporans.map((l, index) => (
                        <tr key={l.id}>
                          <td>{index + 1}</td>
                          <td>
                            <div className="fw-bold">{l.barang?.nama_barang || 'Barang'}</div>
                            <small className="text-muted"><code>{l.barang?.kode_barang}</code></small>
                          </td>
                          <td>
                            <div className="fw-bold small">{l.user?.name || 'User'}</div>
                            <span className="badge bg-secondary small">@{l.user?.username}</span>
                          </td>
                          <td className="small text-dark">{l.keterangan || '-'}</td>
                          <td>
                            <span className={`badge ${
                              l.status === 'Selesai' ? 'bg-success' :
                              l.status === 'Proses' ? 'bg-warning text-dark' : 'bg-danger'
                            }`}>
                              {l.status}
                            </span>
                          </td>
                          <td className="text-end">
                            {l.status !== 'Selesai' && (
                              <button 
                                onClick={() => handleOpenAddPerbaikan(l)} 
                                className="btn btn-warning btn-sm rounded-2 px-3 fw-semibold"
                                title="Tangani Perbaikan"
                              >
                                <i className="bi bi-tools me-1"></i> Tangani Perbaikan
                              </button>
                            )}
                            {l.status === 'Selesai' && (
                              <span className="badge bg-light text-success border py-1 px-2">Selesai Diperbaiki</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PAGE 2: MENU LAPORAN KERUSAKAN (Catatan Perbaikan Teknisi) */}
          {activeSubTab === 'catatan' && (
            <div>
              <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                <div>
                  <h5 className="fw-bold m-0 text-dark">
                    <i className="bi bi-journal-check text-success me-2"></i> Catatan & Riwayat Perbaikan Teknisi
                  </h5>
                  <p className="text-muted small m-0">Rekapitulasi catatan tindakan perbaikan, penggantian komponen, dan riwayat status</p>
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
                totalItemsCount={filteredPerbaikans.length}
                onOpenExportModal={() => { setExportDataType('perbaikan'); setShowExportModal(true); }}
                title="Catatan Perbaikan"
              />

              {/* Status Filter Bar - Ringkas & Sederhana */}
              <div className="d-flex align-items-center justify-content-between mb-3 bg-light p-2 rounded-3 border flex-wrap gap-2">
                <div className="d-flex align-items-center gap-2">
                  <span className="small text-muted fw-bold"><i className="bi bi-funnel-fill me-1 text-success"></i>Filter Status Perbaikan:</span>
                  <select 
                    value={perbaikanStatusFilter} 
                    onChange={(e) => setPerbaikanStatusFilter(e.target.value)}
                    className="form-select form-select-sm border-0 shadow-sm fw-semibold text-dark bg-white"
                    style={{ width: 'auto', minWidth: '200px' }}
                  >
                    <option value="all">Semua Riwayat ({perbaikans.length})</option>
                    <option value="Proses">Proses Perbaikan ({perbaikans.filter(p => p.status === 'Proses').length})</option>
                    <option value="Selesai">Selesai (Diperbaiki) ({perbaikans.filter(p => p.status === 'Selesai').length})</option>
                    <option value="Tidak Dapat Diperbaiki">Tidak Dapat Diperbaiki ({perbaikans.filter(p => p.status === 'Tidak Dapat Diperbaiki').length})</option>
                  </select>
                </div>
                <span className="badge bg-white text-dark border px-3 py-2 rounded-pill small fw-semibold">
                  {filteredPerbaikans.length} Catatan Ditemukan
                </span>
              </div>

              <div className="table-responsive">
                <table className="table table-hover align-middle bg-white rounded-3">
                  <thead className="table-light">
                    <tr>
                      <th>No</th>
                      <th>Barang</th>
                      <th>Tgl Mulai Perbaikan</th>
                      <th>Status Perbaikan</th>
                      <th>Catatan Tindakan / Perbaikan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPerbaikans.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center py-4 text-muted">
                          <i className="bi bi-inbox fs-3 d-block mb-1 text-secondary"></i>
                          Belum ada catatan perbaikan {perbaikanStatusFilter !== 'all' ? `dengan status "${perbaikanStatusFilter}"` : ''}
                        </td>
                      </tr>
                    ) : (
                      filteredPerbaikans.map((p, index) => (
                        <tr key={p.id}>
                          <td>{index + 1}</td>
                          <td>
                            <div className="fw-bold">{p.laporan?.barang?.nama_barang || 'Barang'}</div>
                            <small className="text-muted">Target Laporan #{p.laporankerusakan_id}</small>
                          </td>
                          <td className="small">{p.tanggal_perbaikan}</td>
                          <td>
                            <span className={`badge ${
                              p.status === 'Selesai' ? 'bg-success' :
                              p.status === 'Proses' ? 'bg-warning text-dark' :
                              p.status === 'Tidak Dapat Diperbaiki' ? 'bg-secondary' : 'bg-info text-dark'
                            }`}>
                              {p.status}
                            </span>
                          </td>
                          <td className="small text-dark">{p.keterangan || '-'}</td>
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

      {/* Modal Form Catat Perbaikan */}
      {showModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold">Catat Tindakan Perbaikan</h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <form onSubmit={handleSavePerbaikan}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label small fw-bold">Target Laporan Kerusakan</label>
                    <select 
                      className="form-select" 
                      required
                      value={formData.laporankerusakan_id}
                      onChange={(e) => setFormData({ ...formData, laporankerusakan_id: e.target.value })}
                    >
                      <option value="">-- Pilih Laporan --</option>
                      {laporans.map((l, index) => (
                        <option key={l.id} value={l.id}>
                          Laporan #{index + 1} - {l.barang?.nama_barang} ({l.keterangan || 'Tidak ada ket.'})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="row">
                    <div className="col-6 mb-3">
                      <label className="form-label small fw-bold">Tanggal Mulai</label>
                      <input 
                        type="date" 
                        className="form-control" 
                        required 
                        value={formData.tanggal_perbaikan}
                        onChange={(e) => setFormData({ ...formData, tanggal_perbaikan: e.target.value })}
                      />
                    </div>
                    <div className="col-6 mb-3">
                      <label className="form-label small fw-bold">Status Perbaikan</label>
                      <select 
                        className="form-select" 
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      >
                        <option value="Proses">Proses Perbaikan</option>
                        <option value="Selesai">Selesai (Diperbaiki)</option>
                        <option value="Tidak Dapat Diperbaiki">Tidak Dapat Diperbaiki</option>
                      </select>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-bold">Catatan Perbaikan / Tindakan</label>
                    <textarea 
                      className="form-control" 
                      rows="3" 
                      placeholder="Masukkan detail komponen yang diganti atau tindakan teknisi..."
                      value={formData.keterangan}
                      onChange={(e) => setFormData({ ...formData, keterangan: e.target.value })}
                    ></textarea>
                  </div>
                </div>

                <div className="modal-footer border-0 pt-0">
                  <button type="button" className="btn btn-light btn-sm" onClick={() => setShowModal(false)}>Batal</button>
                  <button type="submit" className="btn btn-warning btn-sm px-3">Simpan Perbaikan</button>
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
        data={exportDataType === 'perbaikan' ? perbaikans : laporans}
        dataType={exportDataType}
        title={exportDataType === 'perbaikan' ? 'Export Rekap Catatan Perbaikan' : 'Export Rekap Laporan Kerusakan'}
      />
    </div>
  );
}

export default TeknisiDashboard;
