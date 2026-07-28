import axios from 'axios';

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  }
});

// Interceptor Request: Otomatis tambahkan Authorization Header (Bearer Token) jika ada
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor Response: Tangani error autentikasi (401)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

// Helper API Modul untuk Berbagai Fitur Backend
export const authApi = {
  login: (credentials) => api.post('/login', credentials),
  logout: () => api.post('/logout'),
  getUser: () => api.get('/user'),
};

export const barangApi = {
  getAll: () => api.get('/barang'),
  getById: (id) => api.get(`/barang/${id}`),
  create: (data) => api.post('/barang', data),
  update: (id, data) => api.put(`/barang/${id}`, data),
  delete: (id) => api.delete(`/barang/${id}`),
};

export const kategoriApi = {
  getAll: () => api.get('/kategori'),
  getById: (id) => api.get(`/kategori/${id}`),
  create: (data) => api.post('/kategori', data),
  update: (id, data) => api.put(`/kategori/${id}`, data),
  delete: (id) => api.delete(`/kategori/${id}`),
};

export const ruanganApi = {
  getAll: () => api.get('/ruangan'),
  getById: (id) => api.get(`/ruangan/${id}`),
  create: (data) => api.post('/ruangan', data),
  update: (id, data) => api.put(`/ruangan/${id}`, data),
  delete: (id) => api.delete(`/ruangan/${id}`),
};

export const peminjamanApi = {
  getAll: () => api.get('/peminjaman'),
  getById: (id) => api.get(`/peminjaman/${id}`),
  create: (data) => api.post('/peminjaman', data),
  update: (id, data) => api.put(`/peminjaman/${id}`, data),
  delete: (id) => api.delete(`/peminjaman/${id}`),
  setujui: (id) => api.put(`/peminjaman/${id}/setujui`),
  tolak: (id) => api.put(`/peminjaman/${id}/tolak`),
  selesai: (id, data) => api.put(`/peminjaman/${id}/selesai`, data),
  ajukanPengembalian: (id, data) => api.put(`/peminjaman/${id}/ajukan-pengembalian`, data),
};

export const laporanKerusakanApi = {
  getAll: () => api.get('/laporankerusakan'),
  getById: (id) => api.get(`/laporankerusakan/${id}`),
  create: (data) => api.post('/laporankerusakan', data),
  update: (id, data) => api.put(`/laporankerusakan/${id}`, data),
  delete: (id) => api.delete(`/laporankerusakan/${id}`),
};

export const perbaikanApi = {
  getAll: () => api.get('/perbaikan'),
  getById: (id) => api.get(`/perbaikan/${id}`),
  create: (data) => api.post('/perbaikan', data),
  update: (id, data) => api.put(`/perbaikan/${id}`, data),
  delete: (id) => api.delete(`/perbaikan/${id}`),
};

export const userApi = {
  getAll: () => api.get('/user'),
  getById: (id) => api.get(`/user/${id}`),
  create: (data) => api.post('/user', data),
  update: (id, data) => api.put(`/user/${id}`, data),
  toggleStatus: (id, data) => api.put(`/user/${id}/toggle-status`, data),
  delete: (id) => api.delete(`/user/${id}`),
};

export default api;