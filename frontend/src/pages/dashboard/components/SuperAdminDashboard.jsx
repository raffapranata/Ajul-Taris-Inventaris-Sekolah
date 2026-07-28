import { useState, useEffect, useMemo } from 'react';
import { userApi } from '../../../api/Api';

import AdminSarprasDashboard from './AdminSarprasDashboard';
import TeknisiDashboard from './TeknisiDashboard';
import UserDashboard from './UserDashboard';

function SuperAdminDashboard({ currentUser }) {
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });

  // Category Filter & Search State
  const [roleFilter, setRoleFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Form Modal State
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    role: 'staff',
    kelas: '',
    password: '',
    password_confirmation: ''
  });

  const rolesList = [
    { value: 'superadmin', label: 'Superadmin' },
    { value: 'admin_sarpras', label: 'Admin Sarpras' },
    { value: 'teknisi', label: 'Teknisi' },
    { value: 'guru', label: 'Guru' },
    { value: 'siswa', label: 'Siswa' },
    { value: 'staff', label: 'Staff' },
  ];

  const filterCategories = [
    { key: 'all', label: 'Semua User', icon: 'bi-people-fill' },
    { key: 'superadmin', label: 'Superadmin', icon: 'bi-shield-lock-fill' },
    { key: 'admin_sarpras', label: 'Admin Sarpras', icon: 'bi-building-fill' },
    { key: 'teknisi', label: 'Teknisi', icon: 'bi-tools' },
    { key: 'guru', label: 'Guru', icon: 'bi-person-badge-fill' },
    { key: 'siswa', label: 'Siswa', icon: 'bi-mortarboard-fill' },
    { key: 'staff', label: 'Staff', icon: 'bi-person-vcard-fill' },
  ];

  const getRoleCount = (roleKey) => {
    if (roleKey === 'all') return users.length;
    return users.filter(u => u.role === roleKey).length;
  };

  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      const matchesRole = roleFilter === 'all' || u.role === roleFilter;
      const matchesSearch = searchQuery.trim() === '' || 
        u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (u.kelas && u.kelas.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesRole && matchesSearch;
    });
  }, [users, roleFilter, searchQuery]);

  const fetchUsers = async (isInitial = false) => {
    if (isInitial) setLoading(true);
    try {
      const res = await userApi.getAll();
      if (res.data && res.data.data) {
        setUsers(res.data.data);
      }
    } catch (err) {
      if (isInitial) showAlert('danger', err.response?.data?.message || 'Gagal memuat data pengguna.');
    } finally {
      if (isInitial) setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(true);
    const interval = setInterval(() => {
      if (!document.hidden) {
        fetchUsers(false);
      }
    }, 12000); // Optimized auto refresh interval
    return () => clearInterval(interval);
  }, []);

  const showAlert = (type, message) => {
    setAlert({ show: true, type, message });
    setTimeout(() => setAlert({ show: false, type: '', message: '' }), 4000);
  };

  const handleToggleStatus = async (u) => {
    try {
      const response = await userApi.toggleStatus(u.id, { is_active: !u.is_active });
      showAlert('success', response.data?.message || 'Status akun berhasil diperbarui!');
      fetchUsers();
    } catch (err) {
      showAlert('danger', 'Gagal memperbarui status akun.');
    }
  };

  const handleOpenAddModal = () => {
    setIsEditing(false);
    setEditId(null);
    setShowPassword(false);
    setShowConfirmPassword(false);
    setFormData({
      name: '',
      username: '',
      role: 'staff',
      kelas: '',
      password: '',
      password_confirmation: ''
    });
    setShowModal(true);
  };

  const handleOpenEditModal = (userItem) => {
    setIsEditing(true);
    setEditId(userItem.id);
    setShowPassword(false);
    setShowConfirmPassword(false);
    setFormData({
      name: userItem.name,
      username: userItem.username,
      role: userItem.role,
      kelas: userItem.kelas || '',
      password: '',
      password_confirmation: ''
    });
    setShowModal(true);
  };

  // Custom Frontend Modals State
  const [confirmModal, setConfirmModal] = useState({ show: false, user: null });
  const [usernameWarningModal, setUsernameWarningModal] = useState({ show: false, username: '' });
  const [passwordWarningModal, setPasswordWarningModal] = useState({ show: false, length: 0 });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();

    // Check duplicate username on frontend
    const existingUser = users.find(
      u => u.username.toLowerCase() === formData.username.trim().toLowerCase() && (!isEditing || u.id !== editId)
    );
    if (existingUser) {
      setUsernameWarningModal({ show: true, username: formData.username });
      return;
    }

    // Check minimum 8 characters password validation
    if (!isEditing || formData.password.length > 0) {
      if (formData.password.length < 8) {
        setPasswordWarningModal({ show: true, length: formData.password.length });
        return;
      }
    }

    // Check password confirmation match
    if (formData.password.length > 0 && formData.password !== formData.password_confirmation) {
      showAlert('danger', 'Konfirmasi password tidak cocok dengan password yang dimasukkan!');
      return;
    }

    try {
      if (isEditing) {
        await userApi.update(editId, formData);
        showAlert('success', 'Pengguna berhasil diperbarui!');
      } else {
        await userApi.create(formData);
        showAlert('success', 'Pengguna baru berhasil ditambahkan!');
      }
      setShowModal(false);
      fetchUsers();
    } catch (err) {
      const serverErrors = err.response?.data?.errors;
      if (serverErrors && serverErrors.username) {
        setUsernameWarningModal({ show: true, username: formData.username });
      } else if (serverErrors && serverErrors.password) {
        setPasswordWarningModal({ show: true, length: formData.password.length });
      } else {
        showAlert('danger', err.response?.data?.message || 'Terjadi kesalahan saat menyimpan data.');
      }
    }
  };

  const handleRequestDelete = (userItem) => {
    if (userItem.id === currentUser.id) {
      showAlert('warning', 'Tidak dapat menghapus akun sendiri.');
      return;
    }
    setConfirmModal({ show: true, user: userItem });
  };

  const handleConfirmDelete = async () => {
    if (!confirmModal.user) return;
    try {
      await userApi.delete(confirmModal.user.id);
      showAlert('success', `Pengguna "${confirmModal.user.name}" berhasil dihapus.`);
      fetchUsers();
    } catch (err) {
      showAlert('danger', err.response?.data?.message || 'Gagal menghapus pengguna.');
    } finally {
      setConfirmModal({ show: false, user: null });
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



      {/* TAB 1: MANAJEMEN USER */}
      {activeTab === 'users' && (
        <div>
          <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
            <div>
              <h5 className="fw-bold m-0 text-dark">
                <i className="bi bi-people-fill text-danger me-2"></i> Manajemen Pengguna System
              </h5>
              <p className="text-muted small m-0">Kelola akun, peran, dan kredensial semua pengguna sistem</p>
            </div>

            <button onClick={handleOpenAddModal} className="btn btn-primary btn-sm rounded-3 px-3">
              <i className="bi bi-plus-lg me-1"></i> Tambah Pengguna
            </button>
          </div>

          {/* Bar Kategori Role & Pencarian - Ringkas & Sederhana */}
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3 bg-light p-2 rounded-3 border">
            <div className="d-flex align-items-center gap-2">
              <span className="small text-muted fw-bold"><i className="bi bi-funnel-fill me-1 text-danger"></i>Filter Role:</span>
              <select 
                value={roleFilter} 
                onChange={(e) => setRoleFilter(e.target.value)}
                className="form-select form-select-sm border-0 shadow-sm fw-semibold text-dark bg-white"
                style={{ width: 'auto', minWidth: '180px' }}
              >
                {filterCategories.map(cat => (
                  <option key={cat.key} value={cat.key}>
                    {cat.label} ({getRoleCount(cat.key)})
                  </option>
                ))}
              </select>
            </div>

            {/* In-Memory Search */}
            <div className="input-group input-group-sm" style={{ maxWidth: '240px' }}>
              <span className="input-group-text bg-white border-end-0">
                <i className="bi bi-search text-muted"></i>
              </span>
              <input
                type="text"
                className="form-control border-start-0 ps-0"
                placeholder="Cari nama, @username, kelas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button className="btn btn-white border border-start-0 text-muted" onClick={() => setSearchQuery('')}>
                  <i className="bi bi-x-lg"></i>
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status"></div>
              <p className="text-muted small mt-2">Memuat data pengguna...</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>No</th>
                    <th>Nama Lengkap</th>
                    <th>Username</th>
                    <th>Peran & Kelas</th>
                    <th>Status Akun</th>
                    <th>Tanggal Dibuat</th>
                    <th className="text-end">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center py-4 text-muted">
                        <i className="bi bi-inbox fs-3 d-block mb-1 text-secondary"></i>
                        Tidak ada pengguna {roleFilter !== 'all' ? `dengan peran "${roleFilter}"` : ''} {searchQuery ? `sesuai pencarian "${searchQuery}"` : ''}
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u, index) => (
                      <tr key={u.id}>
                        <td>{index + 1}</td>
                        <td className="fw-bold">{u.name}</td>
                        <td><code>@{u.username}</code></td>
                        <td>
                          <span className={`badge ${
                            u.role === 'superadmin' ? 'bg-danger' :
                            u.role === 'admin_sarpras' ? 'bg-primary' :
                            u.role === 'teknisi' ? 'bg-warning text-dark' :
                            u.role === 'siswa' ? 'bg-info text-dark' : 'bg-secondary'
                          }`}>
                            {u.role}
                          </span>
                          {u.role === 'siswa' && u.kelas && (
                            <div className="small mt-1">
                              <span className="badge bg-light text-dark border">
                                <i className="bi bi-mortarboard me-1 text-primary"></i>Kelas: {u.kelas}
                              </span>
                            </div>
                          )}
                        </td>
                        <td>
                          {u.is_active !== false ? (
                            <span className="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 rounded-pill px-2.5 py-1">
                              <i className="bi bi-check-circle-fill me-1"></i>Aktif
                            </span>
                          ) : (
                            <span className="badge bg-danger bg-opacity-10 text-danger border border-danger border-opacity-25 rounded-pill px-2.5 py-1" title="Barang Hilang / Diblokir">
                              <i className="bi bi-slash-circle-fill me-1"></i>Nonaktif (Barang Hilang)
                            </span>
                          )}
                        </td>
                        <td className="small text-muted">
                          {new Date(u.created_at).toLocaleDateString('id-ID')}
                        </td>
                        <td className="text-end">
                          {u.is_active === false ? (
                            <button 
                              onClick={() => handleToggleStatus(u)} 
                              className="btn btn-outline-success btn-sm me-2 rounded-2"
                              title="Buka blokir dan aktifkan kembali akun ini (Barang Ketemu)"
                            >
                              <i className="bi bi-unlock-fill"></i>
                            </button>
                          ) : (
                            <button 
                              onClick={() => handleToggleStatus(u)} 
                              disabled={u.id === currentUser.id}
                              className="btn btn-outline-secondary btn-sm me-2 rounded-2"
                              title="Nonaktifkan sementara akun ini"
                            >
                              <i className="bi bi-lock-fill"></i>
                            </button>
                          )}
                          <button 
                            onClick={() => handleOpenEditModal(u)} 
                            className="btn btn-outline-info btn-sm me-2 rounded-2"
                            title="Edit User"
                          >
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button 
                            onClick={() => handleRequestDelete(u)} 
                            disabled={u.id === currentUser.id}
                            className="btn btn-outline-danger btn-sm rounded-2"
                            title="Hapus User"
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Modal Form Add/Edit */}
          {showModal && (
            <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
              <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content rounded-4 border-0 shadow">
                  <div className="modal-header border-0 pb-0">
                    <h5 className="modal-title fw-bold">
                      {isEditing ? 'Edit Data Pengguna' : 'Tambah Pengguna Baru'}
                    </h5>
                    <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
                  </div>
                  <form onSubmit={handleSave}>
                    <div className="modal-body">
                      <div className="mb-3">
                        <label className="form-label small fw-bold">Nama Lengkap</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          required 
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                      </div>

                      <div className="mb-3">
                        <label className="form-label small fw-bold">Username</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          required 
                          value={formData.username}
                          onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        />
                      </div>

                      <div className="mb-3">
                        <label className="form-label small fw-bold">Peran</label>
                        <select 
                          className="form-select" 
                          value={formData.role}
                          onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                        >
                          {rolesList.map(r => (
                            <option key={r.value} value={r.value}>{r.label}</option>
                          ))}
                        </select>
                      </div>

                      {formData.role === 'siswa' && (
                        <div className="mb-3">
                          <label className="form-label small fw-bold text-dark">
                            Kelas Siswa <span className="text-danger">*</span>
                          </label>
                          <input 
                            type="text" 
                            className="form-control" 
                            required={formData.role === 'siswa'}
                            placeholder="Contoh: X RPL 1, XI BR, XII AKL 2"
                            value={formData.kelas}
                            onChange={(e) => setFormData({ ...formData, kelas: e.target.value })}
                          />
                        </div>
                      )}

                      <div className="mb-3">
                        <label className="form-label small fw-bold">
                          Password {isEditing && <span className="text-muted fw-normal">(Kosongkan jika tidak diubah)</span>}
                        </label>
                        <div className="input-group">
                          <input 
                            type={showPassword ? "text" : "password"} 
                            className="form-control" 
                            required={!isEditing}
                            minLength="8"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            placeholder="Minimal 8 karakter"
                          />
                          <button 
                            type="button" 
                            className="btn btn-outline-secondary" 
                            onClick={() => setShowPassword(!showPassword)}
                            title={showPassword ? "Sembunyikan Password" : "Tampilkan Password"}
                          >
                            <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                          </button>
                        </div>
                      </div>

                      <div className="mb-3">
                        <label className="form-label small fw-bold">Konfirmasi Password</label>
                        <div className="input-group">
                          <input 
                            type={showConfirmPassword ? "text" : "password"} 
                            className="form-control" 
                            required={!isEditing && formData.password.length > 0}
                            minLength="8"
                            value={formData.password_confirmation}
                            onChange={(e) => setFormData({ ...formData, password_confirmation: e.target.value })}
                            placeholder="Ulangi password"
                          />
                          <button 
                            type="button" 
                            className="btn btn-outline-secondary" 
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            title={showConfirmPassword ? "Sembunyikan Password" : "Tampilkan Password"}
                          >
                            <i className={`bi ${showConfirmPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="modal-footer border-0 pt-0">
                      <button type="button" className="btn btn-light rounded-3" onClick={() => setShowModal(false)}>Batal</button>
                      <button type="submit" className="btn btn-primary rounded-3">Simpan</button>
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
                    <h5 className="fw-bold text-dark mb-2">Konfirmasi Hapus Pengguna</h5>
                    <p className="text-muted small mb-4">
                      Apakah Anda yakin ingin menghapus akun <strong>{confirmModal.user?.name}</strong> (<code>@{confirmModal.user?.username}</code>)? Tindakan ini tidak dapat dibatalkan.
                    </p>
                    <div className="d-flex justify-content-center gap-3">
                      <button 
                        type="button" 
                        className="btn btn-light rounded-3 px-4 fw-semibold"
                        onClick={() => setConfirmModal({ show: false, user: null })}
                      >
                        Batal
                      </button>
                      <button 
                        type="button" 
                        className="btn btn-danger rounded-3 px-4 fw-semibold"
                        onClick={handleConfirmDelete}
                      >
                        Ya, Hapus Akun
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Custom Frontend Username Warning Modal */}
          {usernameWarningModal.show && (
            <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1060 }}>
              <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content rounded-4 border-0 shadow-lg p-3">
                  <div className="modal-body text-center p-4">
                    <div className="text-warning mb-3">
                      <i className="bi bi-shield-exclamation display-4"></i>
                    </div>
                    <h5 className="fw-bold text-dark mb-2">Peringatan Username</h5>
                    <p className="text-muted small mb-4">
                      Username <strong className="text-danger">@{usernameWarningModal.username}</strong> sudah digunakan oleh pengguna lain! Harap gunakan username yang berbeda.
                    </p>
                    <button 
                      type="button" 
                      className="btn btn-warning text-dark rounded-3 px-4 fw-semibold"
                      onClick={() => setUsernameWarningModal({ show: false, username: '' })}
                    >
                      Mengerti, Ubah Username
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Custom Frontend Password Minimum Length Warning Modal */}
          {passwordWarningModal.show && (
            <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1070 }}>
              <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content rounded-4 border-0 shadow-lg p-3">
                  <div className="modal-body text-center p-4">
                    <div className="text-danger mb-3">
                      <i className="bi bi-shield-lock-fill display-4"></i>
                    </div>
                    <h5 className="fw-bold text-dark mb-2">Peringatan Keamanan Password</h5>
                    <p className="text-muted small mb-4">
                      Password harus memiliki <strong className="text-danger">minimal 8 karakter</strong>! <br />
                      <span className="text-secondary small">(Password yang Anda masukkan baru {passwordWarningModal.length} karakter)</span>
                    </p>
                    <button 
                      type="button" 
                      className="btn btn-danger rounded-3 px-4 fw-semibold"
                      onClick={() => setPasswordWarningModal({ show: false, length: 0 })}
                    >
                      Mengerti, Perbaiki Password
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Render subcomponents when superadmin chooses other sidebar menus */}
      {activeTab === 'sarpras' && <AdminSarprasDashboard />}
      {activeTab === 'teknisi' && <TeknisiDashboard />}
      {activeTab === 'user_features' && <UserDashboard currentUser={currentUser} />}
    </div>
  );
}

export default SuperAdminDashboard;
