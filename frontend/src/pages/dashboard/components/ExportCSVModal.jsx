import { useState, useMemo } from 'react';

function ExportCSVModal({ show, onClose, data = [], dataType = 'peminjaman', title = 'Export Rekap Data CSV' }) {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const currentMonthStr = useMemo(() => new Date().toISOString().slice(0, 7), []);
  const currentYearStr = useMemo(() => String(new Date().getFullYear()), []);

  const [scope, setScope] = useState('hari'); // 'hari' | 'bulan' | 'tahun' | 'keseluruhan'
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [selectedMonth, setSelectedMonth] = useState(currentMonthStr);
  const [selectedYear, setSelectedYear] = useState(currentYearStr);

  const getItemDateStr = (item) => {
    const raw = item.tanggal_peminjaman || item.tanggal_laporan || item.tanggal_perbaikan || item.tanggal_masuk || item.created_at || '';
    if (!raw) return '';
    return String(raw).split('T')[0].split(' ')[0];
  };

  const filteredData = useMemo(() => {
    if (!Array.isArray(data)) return [];
    return data.filter(item => {
      const itemDate = getItemDateStr(item);
      if (!itemDate) return scope === 'keseluruhan';

      if (scope === 'hari') {
        return itemDate === selectedDate;
      } else if (scope === 'bulan') {
        return itemDate.startsWith(selectedMonth);
      } else if (scope === 'tahun') {
        return itemDate.startsWith(selectedYear);
      } else {
        return true; // 'keseluruhan'
      }
    });
  }, [data, scope, selectedDate, selectedMonth, selectedYear]);

  if (!show) return null;

  const handleDownload = () => {
    let headers = [];
    let rows = [];

    if (dataType === 'peminjaman') {
      headers = ['No', 'Peminjam', 'Username', 'Role/Kelas', 'Kode Barang', 'Nama Barang', 'Jumlah Pinjam', 'Tanggal Peminjaman', 'Batas Pengembalian', 'Jam Pengembalian', 'Status Peminjaman'];
      rows = filteredData.map((p, idx) => [
        idx + 1,
        p.user?.name || '-',
        p.user?.username || '-',
        p.user?.role === 'siswa' && p.user?.kelas ? `Siswa (${p.user.kelas})` : p.user?.role || '-',
        p.barang?.kode_barang || '-',
        p.barang?.nama_barang || '-',
        `${p.jumlah_pinjam || 1} ${p.barang?.satuan || 'Pcs'}`,
        p.tanggal_peminjaman || '-',
        p.tanggal_pengembalian || '-',
        p.jam_pengembalian || '-',
        p.status || '-'
      ]);
    } else if (dataType === 'laporan') {
      headers = ['No', 'Pelapor', 'Role', 'Kode Barang', 'Nama Barang', 'Tanggal Laporan', 'Keterangan Kerusakan', 'Status Laporan'];
      rows = filteredData.map((l, idx) => [
        idx + 1,
        l.user?.name || '-',
        l.user?.role || '-',
        l.barang?.kode_barang || '-',
        l.barang?.nama_barang || '-',
        l.tanggal_laporan || '-',
        l.keterangan || '-',
        l.status || '-'
      ]);
    } else if (dataType === 'perbaikan') {
      headers = ['No', 'Teknisi', 'Kode Barang', 'Nama Barang', 'Tanggal Perbaikan', 'Tanggal Selesai', 'Status Perbaikan', 'Tindakan/Keterangan'];
      rows = filteredData.map((pr, idx) => [
        idx + 1,
        pr.user?.name || '-',
        pr.laporankerusakan?.barang?.kode_barang || '-',
        pr.laporankerusakan?.barang?.nama_barang || '-',
        pr.tanggal_perbaikan || '-',
        pr.tanggal_selesai || '-',
        pr.status || '-',
        pr.keterangan || '-'
      ]);
    } else {
      headers = ['No', 'Kode Barang', 'Nama Barang', 'Kategori', 'Jumlah Stok', 'Satuan', 'Kondisi', 'Lokasi', 'Tanggal Masuk'];
      rows = filteredData.map((b, idx) => [
        idx + 1,
        b.kode_barang || '-',
        b.nama_barang || '-',
        b.kategori?.name || '-',
        b.jumlah || 0,
        b.satuan || 'Pcs',
        b.kondisi || 'Baik',
        b.lokasi || '-',
        b.tanggal_masuk || '-'
      ]);
    }

    const escapeCsv = (val) => {
      if (val === null || val === undefined) return '""';
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    };

    let csvStr = '\uFEFF';
    csvStr += headers.map(escapeCsv).join(',') + '\n';
    rows.forEach(row => {
      csvStr += row.map(escapeCsv).join(',') + '\n';
    });

    const blob = new Blob([csvStr], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    let scopeTag = scope === 'hari' ? selectedDate : scope === 'bulan' ? selectedMonth : scope === 'tahun' ? selectedYear : 'Keseluruhan';
    link.href = url;
    link.setAttribute('download', `Rekap_${dataType.toUpperCase()}_${scope}_${scopeTag}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    onClose();
  };

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.4)', zIndex: 1060 }}>
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '440px' }}>
        <div className="modal-content border-0 shadow rounded-4 overflow-hidden">
          {/* Header */}
          <div className="modal-header border-0 pb-0 pt-4 px-4">
            <h6 className="modal-title fw-bold text-dark d-flex align-items-center gap-2 m-0 fs-6">
              <i className="bi bi-file-earmark-spreadsheet text-success fs-5"></i> {title}
            </h6>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>

          <div className="modal-body p-4">
            <label className="form-label small text-muted mb-2 fw-semibold">Pilih Periode Eksport:</label>

            {/* Sleek Segment Pill Tabs */}
            <div className="nav nav-pills nav-fill bg-light p-1 rounded-3 mb-3 border">
              <button
                className={`nav-link py-1.5 px-2 small fw-semibold rounded-2 transition-all ${scope === 'hari' ? 'bg-white text-dark shadow-sm' : 'text-secondary'}`}
                onClick={() => setScope('hari')}
              >
                Per Hari
              </button>
              <button
                className={`nav-link py-1.5 px-2 small fw-semibold rounded-2 transition-all ${scope === 'bulan' ? 'bg-white text-dark shadow-sm' : 'text-secondary'}`}
                onClick={() => setScope('bulan')}
              >
                Per Bulan
              </button>
              <button
                className={`nav-link py-1.5 px-2 small fw-semibold rounded-2 transition-all ${scope === 'tahun' ? 'bg-white text-dark shadow-sm' : 'text-secondary'}`}
                onClick={() => setScope('tahun')}
              >
                Per Tahun
              </button>
              <button
                className={`nav-link py-1.5 px-2 small fw-semibold rounded-2 transition-all ${scope === 'keseluruhan' ? 'bg-white text-dark shadow-sm' : 'text-secondary'}`}
                onClick={() => setScope('keseluruhan')}
              >
                Semua
              </button>
            </div>

            {/* Input Filter Based on Selected Scope */}
            {scope === 'hari' && (
              <div className="mb-3">
                <label className="form-label extra-small text-muted mb-1">Tanggal:</label>
                <input
                  type="date"
                  className="form-control form-control-sm border-secondary-subtle rounded-2"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                />
              </div>
            )}

            {scope === 'bulan' && (
              <div className="mb-3">
                <label className="form-label extra-small text-muted mb-1">Bulan & Tahun:</label>
                <input
                  type="month"
                  className="form-control form-control-sm border-secondary-subtle rounded-2"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                />
              </div>
            )}

            {scope === 'tahun' && (
              <div className="mb-3">
                <label className="form-label extra-small text-muted mb-1">Tahun:</label>
                <select
                  className="form-select form-select-sm border-secondary-subtle rounded-2"
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                >
                  {[2024, 2025, 2026, 2027, 2028, 2029, 2030].map(y => (
                    <option key={y} value={String(y)}>{y}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Minimalist Data Counter */}
            <div className="d-flex align-items-center justify-content-between bg-light p-2.5 px-3 rounded-3 border mb-3">
              <span className="small text-muted">Total data ditemukan:</span>
              <span className="badge bg-primary-subtle text-primary border border-primary-subtle rounded-pill px-2.5 py-1 fw-bold">
                {filteredData.length} Baris
              </span>
            </div>

            {/* Modal Actions */}
            <div className="d-flex justify-content-end gap-2 pt-2">
              <button type="button" className="btn btn-light btn-sm rounded-2 px-3 fw-medium text-secondary" onClick={onClose}>
                Batal
              </button>
              <button
                type="button"
                className="btn btn-success btn-sm rounded-2 px-3 fw-bold d-inline-flex align-items-center gap-1 shadow-sm"
                onClick={handleDownload}
                disabled={filteredData.length === 0}
              >
                <i className="bi bi-download"></i> Unduh CSV
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ExportCSVModal;
