import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../../api/Api';

function LoginPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [credentials, setCredentials] = useState({
    username: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showBlockedModal, setShowBlockedModal] = useState(false);
  const [blockedMessage, setBlockedMessage] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (!credentials.username || !credentials.password) {
      setError('Username dan Kata Sandi wajib diisi!');
      return;
    }

    setLoading(true);
    try {
      const response = await authApi.login(credentials);
      if (response.data && (response.data.token || response.data.success)) {
        const token = response.data.token;
        const user = response.data.user;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        setSuccess(true);
        setTimeout(() => {
          setSuccess(false);
          navigate('/dashboard');
        }, 1200);
      }
    } catch (err) {
      if (err.response?.data?.is_blocked || err.response?.status === 403) {
        const msg = err.response?.data?.message || 'kamu menghilangkan barang silahkan konfirmasi langsung ke staff atau kepala sarpras';
        setBlockedMessage(msg);
        setShowBlockedModal(true);
      } else {
        const msg = err.response?.data?.message || 'Gagal terhubung ke server backend / Username & Password salah.';
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page d-flex align-items-center justify-content-center" style={{
      minHeight: '100vh',
      background: 'linear-gradient(rgba(0, 0, 0, 0.8), rgba(0, 0, 0, 0.95)), url("/src/assets/img/hero-bg.jpg") center center/cover no-repeat fixed',
      padding: '20px'
    }}>
      <div className="card border-0 shadow-lg p-4 rounded-4" style={{
        maxWidth: '400px',
        width: '100%',
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.1)'
      }}>
        <div className="text-center mb-4">
          <Link to="/" className="text-decoration-none">
            <h1 style={{
              fontFamily: "'Satisfy', cursive",
              color: '#ffffff',
              fontSize: '48px',
              fontWeight: '400',
              margin: 0
            }}>
              Ajul Taris
            </h1>
          </Link>
          <p className="text-white-50 small mt-2">Sistem Informasi Inventaris Barang Sekolah</p>
        </div> 

        {error && <div className="alert alert-danger py-2 small" role="alert">{error}</div>}
        {success && <div className="alert alert-success py-2 small" role="alert">Autentikasi berhasil, memuat halaman...</div>}

        <form onSubmit={handleLogin}>
          <div className="mb-3">
            <label className="form-label text-white-50 small fw-bold">Username</label>
            <div className="input-group">
              <span className="input-group-text bg-transparent border-secondary text-white-50">
                <i className="bi bi-person"></i>
              </span>
              <input
                type="text"
                name="username"
                value={credentials.username}
                onChange={handleChange}
                placeholder="Masukkan Username"
                className="form-control bg-transparent border-secondary text-white login-input"
                style={{
                  color: '#fff',
                  boxShadow: 'none'
                }}
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="form-label text-white-50 small fw-bold">Kata Sandi</label>
            <div className="input-group">
              <span className="input-group-text bg-transparent border-secondary text-white-50">
                <i className="bi bi-lock"></i>
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={credentials.password}
                onChange={handleChange}
                placeholder="Masukkan Kata Sandi"
                className="form-control bg-transparent border-secondary text-white login-input"
                style={{
                  color: '#fff',
                  boxShadow: 'none'
                }}
              />
              <button
                type="button"
                className="btn btn-outline-secondary border-secondary text-white-50"
                onClick={() => setShowPassword(!showPassword)}
                title={showPassword ? 'Sembunyikan Kata Sandi' : 'Tampilkan Kata Sandi'}
                style={{
                  borderTopRightRadius: '0.375rem',
                  borderBottomRightRadius: '0.375rem',
                  cursor: 'pointer'
                }}
              >
                <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn btn-info text-white w-100 py-2 fw-semibold mb-3" style={{
            backgroundColor: '#03c4eb',
            borderColor: '#03c4eb'
          }}>
            {loading ? (
              <span><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Memproses...</span>
            ) : (
              'Masuk'
            )}
          </button>
        </form>

        <div className="text-center mt-3">
          <Link to="/" className="text-white-50 small text-decoration-none hover-link" style={{ transition: '0.3s' }} onMouseEnter={(e) => e.target.style.color = '#fff'} onMouseLeave={(e) => e.target.style.color = 'rgba(255,255,255,0.5)'}>
            <i className="bi bi-arrow-left me-1"></i> Kembali ke Beranda
          </Link>
        </div>
      </div>

      {/* Pop-up Modal Akun Diblokir karena Menghilangkan Barang */}
      {showBlockedModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 1070 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow-lg p-3 bg-white">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold text-danger">
                  <i className="bi bi-exclamation-octagon-fill me-2 text-danger"></i>
                  Akses Akun Dibatasi
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowBlockedModal(false)}></button>
              </div>

              <div className="modal-body text-center py-4">
                <div className="mb-3">
                  <i className="bi bi-shield-x text-danger display-1"></i>
                </div>
                <h6 className="fw-bold text-dark mb-2" style={{ fontSize: '17px', lineHeight: '1.5' }}>
                  "{blockedMessage}"
                </h6>
                <p className="text-muted small m-0 mt-3">
                  Harap temui Petugas Staff Sarpras atau Kepala Sarpras di ruang inventaris sekolah untuk penyelesaian pertanggungjawaban barang.
                </p>
              </div>

              <div className="modal-footer border-0 pt-0 justify-content-center">
                <button type="button" className="btn btn-danger rounded-3 px-4 fw-bold" onClick={() => setShowBlockedModal(false)}>
                  Saya Mengerti
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LoginPage;
