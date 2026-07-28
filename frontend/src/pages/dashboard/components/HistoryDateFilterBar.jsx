import { useMemo } from 'react';

export const filterHistoryByDate = (dataArray, { filterMode, selectedDate, selectedMonth, selectedYear }) => {
  if (!Array.isArray(dataArray)) return [];
  const todayStr = new Date().toISOString().split('T')[0];

  return dataArray.filter(item => {
    const rawDate = item.tanggal_peminjaman || item.tanggal_laporan || item.tanggal_perbaikan || item.tanggal_masuk || item.created_at || '';
    if (!rawDate) return filterMode === 'semua';
    const itemDateStr = String(rawDate).split('T')[0].split(' ')[0];

    if (filterMode === 'hari') {
      return itemDateStr === todayStr;
    } else if (filterMode === 'tanggal') {
      return itemDateStr === selectedDate;
    } else if (filterMode === 'bulan') {
      return itemDateStr.startsWith(selectedMonth);
    } else if (filterMode === 'tahun') {
      return itemDateStr.startsWith(selectedYear);
    } else {
      return true; // 'semua'
    }
  });
};

function HistoryDateFilterBar({
  filterMode,
  setFilterMode,
  selectedDate,
  setSelectedDate,
  selectedMonth,
  setSelectedMonth,
  selectedYear,
  setSelectedYear,
  totalItemsCount = 0,
  onOpenExportModal = null,
  title = "Riwayat"
}) {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  return (
    <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3 p-2 px-3 bg-light rounded-3 border">
      {/* Left: Clean Minimalist Filter Select & Dynamic Date Input */}
      <div className="d-flex align-items-center gap-2 flex-wrap">
        <span className="small text-muted fw-semibold">
          <i className="bi bi-funnel text-primary me-1"></i>Periode:
        </span>

        <select
          value={filterMode}
          onChange={(e) => {
            const val = e.target.value;
            setFilterMode(val);
            if (val === 'hari') setSelectedDate(todayStr);
          }}
          className="form-select form-select-sm border-0 shadow-sm fw-semibold text-dark bg-white"
          style={{ width: 'auto', minWidth: '175px' }}
        >
          <option value="hari">⚡ Hari Ini (Reset Harian)</option>
          <option value="tanggal">📅 Pilih Tanggal</option>
          <option value="bulan">📆 Per Bulan</option>
          <option value="tahun">🗓️ Per Tahun</option>
          <option value="semua">🌐 Semua Riwayat</option>
        </select>

        {filterMode === 'tanggal' && (
          <input
            type="date"
            className="form-control form-control-sm border-0 shadow-sm bg-white fw-medium text-dark"
            style={{ width: 'auto' }}
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        )}

        {filterMode === 'bulan' && (
          <input
            type="month"
            className="form-control form-control-sm border-0 shadow-sm bg-white fw-medium text-dark"
            style={{ width: 'auto' }}
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          />
        )}

        {filterMode === 'tahun' && (
          <select
            className="form-select form-select-sm border-0 shadow-sm bg-white fw-medium text-dark"
            style={{ width: 'auto' }}
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
          >
            {[2024, 2025, 2026, 2027, 2028, 2029, 2030].map(y => (
              <option key={y} value={String(y)}>{y}</option>
            ))}
          </select>
        )}
      </div>

      {/* Right: Clean Export CSV Button & Badge Count */}
      <div className="d-flex align-items-center gap-2">
        <span className="badge bg-white text-dark border px-3 py-2 rounded-pill small fw-medium shadow-sm">
          {totalItemsCount} {title}
        </span>
        {onOpenExportModal && (
          <button
            onClick={onOpenExportModal}
            className="btn btn-sm btn-outline-success border-0 bg-white shadow-sm fw-semibold d-inline-flex align-items-center gap-1 py-1.5 px-3 rounded-2"
          >
            <i className="bi bi-file-earmark-spreadsheet text-success"></i> Export CSV
          </button>
        )}
      </div>
    </div>
  );
}

export default HistoryDateFilterBar;
