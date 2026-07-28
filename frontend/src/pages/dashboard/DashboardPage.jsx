import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../../api/Api';

import SuperAdminDashboard from './components/SuperAdminDashboard';
import AdminSarprasDashboard from './components/AdminSarprasDashboard';
import TeknisiDashboard from './components/TeknisiDashboard';
import UserDashboard from './components/UserDashboard';
import RingkasanOverview from './components/RingkasanOverview';
import { barangApi, peminjamanApi, laporanKerusakanApi, kategoriApi } from '../../api/Api';

function DashboardPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeMenu, setActiveMenu] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [overviewData, setOverviewData] = useState({ barangs: [], peminjamans: [], laporans: [], kategoris: [] });

  const fetchOverviewData = async () => {
    try {
      const [resB, resP, resL, resK] = await Promise.all([
        barangApi.getAll(),
        peminjamanApi.getAll(),
        laporanKerusakanApi.getAll(),
        kategoriApi.getAll()
      ]);
      setOverviewData({
        barangs: resB.data?.data || [],
        peminjamans: resP.data?.data || [],
        laporans: resL.data?.data || [],
        kategoris: resK.data?.data || []
      });
    } catch (e) {
      console.warn("Failed loading overview analytics:", e);
    }
  };

  useEffect(() => {
    if (activeMenu === 'ringkasan') {
      fetchOverviewData();
    }
  }, [activeMenu]);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');

    if (!storedToken || !storedUser) {
      navigate('/login');
      return;
    }

    try {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);

      // Set default active menu based on role
      if (parsedUser.role === 'superadmin') {
        setActiveMenu('ringkasan');
      } else if (parsedUser.role === 'admin_sarpras') {
        setActiveMenu('ringkasan');
      } else if (parsedUser.role === 'staff') {
        setActiveMenu('ringkasan');
      } else if (parsedUser.role === 'teknisi') {
        setActiveMenu('perbaikan');
      } else {
        setActiveMenu('katalog');
      }
    } catch {
      localStorage.clear();
      navigate('/login');
    }
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch (e) {
      console.warn("Logout error:", e);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/login');
    }
  };

  if (!user) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100 bg-dark text-white">
        <div className="spinner-border text-info" role="status">
          <span className="visually-hidden">Memuat...</span>
        </div>
      </div>
    );
  }

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'superadmin': return 'bg-danger';
      case 'admin_sarpras': return 'bg-primary';
      case 'teknisi': return 'bg-warning text-dark';
      case 'guru': return 'bg-success';
      case 'siswa': return 'bg-info text-dark';
      default: return 'bg-secondary';
    }
  };

  const getRoleDisplayName = (role) => {
    switch (role) {
      case 'superadmin': return 'Superadmin';
      case 'admin_sarpras': return 'Admin Sarpras';
      case 'teknisi': return 'Teknisi Inventaris';
      case 'guru': return 'Guru Pengajar';
      case 'siswa': return 'Siswa';
      case 'staff': return 'Staff Sekolah';
      default: return role;
    }
  };

  // Define sidebar menu options according to role
  const getSidebarMenus = () => {
    if (user.role === 'superadmin') {
      return [
        { id: 'ringkasan', label: 'Ringkasan Analisis', icon: 'bi-grid-1x2-fill' },
        { id: 'users', label: 'Manajemen User System', icon: 'bi-people-fill' },
        { id: 'barang', label: 'Inventaris Barang', icon: 'bi-box-seam' },
        { id: 'kategori', label: 'Kategori Barang', icon: 'bi-tags' },
        { id: 'peminjaman_approval', label: 'Persetujuan Peminjaman', icon: 'bi-arrow-left-right' },
        { id: 'perbaikan', label: 'Penanganan Perbaikan', icon: 'bi-tools' },
        { id: 'katalog', label: 'Katalog & Pinjam User', icon: 'bi-grid' },
      ];
    }

    if (user.role === 'admin_sarpras') {
      return [
        { id: 'ringkasan', label: 'Ringkasan Analisis', icon: 'bi-grid-1x2-fill' },
        { id: 'barang', label: 'Inventaris Barang', icon: 'bi-box-seam' },
        { id: 'kategori', label: 'Kategori Barang', icon: 'bi-tags' },
        { id: 'peminjaman_approval', label: 'Persetujuan Peminjaman', icon: 'bi-arrow-left-right' },
      ];
    }

    if (user.role === 'staff') {
      return [
        { id: 'ringkasan', label: 'Ringkasan Analisis', icon: 'bi-grid-1x2-fill' },
        { id: 'peminjaman_approval', label: 'Persetujuan Peminjaman', icon: 'bi-arrow-left-right' },
        { id: 'katalog', label: 'Katalog Inventaris', icon: 'bi-grid' },
        { id: 'lapor_kerusakan', label: 'Laporkan Kerusakan', icon: 'bi-exclamation-octagon' },
      ];
    }

    if (user.role === 'teknisi') {
      return [
        { id: 'perbaikan', label: 'Tindakan Perbaikan', icon: 'bi-tools' },
        { id: 'laporan_masuk', label: 'Laporan Kerusakan', icon: 'bi-exclamation-triangle' },
      ];
    }

    // Default: guru, siswa
    return [
      { id: 'katalog', label: 'Katalog Inventaris', icon: 'bi-grid' },
      { id: 'peminjaman_saya', label: 'Riwayat Peminjaman Saya', icon: 'bi-clock-history' },
      { id: 'lapor_kerusakan', label: 'Laporkan Kerusakan', icon: 'bi-exclamation-octagon' },
    ];
  };

  const menuItems = getSidebarMenus();

  const getMenuTitle = () => {
    const item = menuItems.find(m => m.id === activeMenu);
    return item ? item.label : 'Dashboard';
  };

  return (
    <div className="min-vh-100 d-flex bg-light">
      {/* LEFT SIDEBAR - INDEPENDENT SCROLL & FIXED STICKY */}
      <aside 
        className={`bg-dark text-white d-flex flex-column transition-all ${sidebarOpen ? 'px-3 py-4' : 'p-2'}`}
        style={{
          width: sidebarOpen ? '280px' : '80px',
          height: '100vh',
          position: 'sticky',
          top: 0,
          overflowY: 'auto',
          backgroundColor: '#121416',
          borderRight: '1px solid rgba(255,255,255,0.08)',
          transition: 'all 0.3s ease',
          zIndex: 1000,
          flexShrink: 0
        }}
      >
        {/* Brand Logo */}
        <div className="d-flex align-items-center justify-content-between mb-4 px-2">
          {sidebarOpen ? (
            <Link to="/" className="text-decoration-none">
              <h3 
                className="m-0 text-white fw-normal" 
                style={{ fontFamily: "'Satisfy', cursive", fontSize: '28px' }}
              >
                Ajul Taris
              </h3>
              <small className="text-white-50 fs-7 d-block" style={{ fontSize: '11px' }}>
                Inventaris Sekolah
              </small>
            </Link>
          ) : (
            <Link to="/" className="text-decoration-none mx-auto">
              <h3 className="m-0 text-white" style={{ fontFamily: "'Satisfy', cursive" }}>AT</h3>
            </Link>
          )}

          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)} 
            className="btn btn-sm btn-link text-white-50 p-0 text-decoration-none border-0"
            title="Toggle Sidebar"
          >
            <i className={`bi ${sidebarOpen ? 'bi-chevron-left' : 'bi-chevron-right'} fs-5`}></i>
          </button>
        </div>

        {/* Navigation Menu Header */}
        {sidebarOpen && (
          <div className="text-uppercase text-white-50 fw-bold px-2 mb-2" style={{ fontSize: '11px', letterSpacing: '1px' }}>
            Menu Utama
          </div>
        )}

        {/* Navigation Menu List */}
        <nav className="nav nav-pills flex-column gap-1 flex-grow-1">
          {menuItems.map((item) => {
            const isActive = activeMenu === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveMenu(item.id)}
                className={`nav-link text-start d-flex align-items-center gap-2 rounded-3 py-2 px-2 transition-all border-0 ${
                  isActive 
                    ? 'bg-info text-white fw-bold shadow-sm' 
                    : 'text-white-50 hover-white bg-transparent'
                }`}
                style={{
                  backgroundColor: isActive ? '#03c4eb' : 'transparent',
                  justifyContent: sidebarOpen ? 'flex-start' : 'center'
                }}
                title={item.label}
              >
                <i className={`bi ${item.icon} ${isActive ? 'text-white' : 'text-white-50'} fs-6`}></i>
                {sidebarOpen && <span className="small text-truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Bottom Sidebar Action Buttons */}
        <div className="pt-3 border-top border-secondary border-opacity-25 d-flex flex-column gap-1">
          <button 
            onClick={handleLogout}
            className="btn btn-logout-sidebar btn-sm border-0 text-start d-flex align-items-center gap-2 rounded-3 py-2 px-2"
          >
            <i className="bi bi-box-arrow-right fs-6"></i>
            {sidebarOpen && <span className="small">Keluar (Logout)</span>}
          </button>
        </div>
      </aside>

      {/* RIGHT MAIN CONTENT */}
      <main className="flex-grow-1 d-flex flex-column overflow-hidden">
        {/* Top Navbar Header */}
        <header className="bg-white border-bottom py-3 px-4 d-flex justify-content-between align-items-center shadow-sm">
          <div>
            <h5 className="fw-bold m-0 text-dark">{getMenuTitle()}</h5>
            <small className="text-muted">Sistem Informasi Inventaris SMKN 17 Jakarta</small>
          </div>

          <div className="d-flex align-items-center gap-2">
            <span className="small text-muted d-none d-sm-inline">
              Halo, <strong>{user.name}</strong> {user.role === 'siswa' && user.kelas ? <span className="badge bg-info text-dark ms-1">Kelas {user.kelas}</span> : ''}
            </span>
          </div>
        </header>

        {/* Dynamic Content View */}
        <div className="p-4 flex-grow-1 overflow-auto">
          {activeMenu === 'ringkasan' && (
            <RingkasanOverview 
              barangs={overviewData.barangs}
              peminjamans={overviewData.peminjamans}
              laporans={overviewData.laporans}
              kategoris={overviewData.kategoris}
            />
          )}

          {activeMenu === 'users' && (
            <SuperAdminDashboard key={activeMenu} currentUser={user} />
          )}

          {(activeMenu === 'barang' || activeMenu === 'kategori' || activeMenu === 'peminjaman_approval') && (
            <AdminSarprasDashboard 
              key={activeMenu} 
              initialTab={activeMenu === 'kategori' ? 'kategori' : activeMenu === 'peminjaman_approval' ? 'peminjaman' : 'barang'} 
            />
          )}

          {(activeMenu === 'perbaikan' || activeMenu === 'laporan_masuk') && (
            <TeknisiDashboard 
              key={activeMenu} 
              initialTab={activeMenu === 'laporan_masuk' ? 'catatan' : 'masuk'} 
            />
          )}

          {(activeMenu === 'katalog' || activeMenu === 'peminjaman_saya' || activeMenu === 'lapor_kerusakan') && (
            <UserDashboard 
              key={activeMenu} 
              currentUser={user} 
              initialTab={activeMenu === 'peminjaman_saya' ? 'peminjaman' : activeMenu === 'lapor_kerusakan' ? 'laporan' : 'katalog'} 
            />
          )}
        </div>

        {/* Minimalist Footer */}
        <footer className="bg-white border-top py-2 px-4 text-muted small d-flex justify-content-between align-items-center">
          <span>&copy; {new Date().getFullYear()} Ajul Taris Inventaris</span>
          <span className="text-muted" style={{ fontSize: '11px' }}>System Active &amp; Protected</span>
        </footer>
      </main>
    </div>
  );
}

export default DashboardPage;
