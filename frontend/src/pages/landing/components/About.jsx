import aboutImg from '../../../assets/img/SMKN 17.png';

function About() {
  return (
    <section id="about" className="about section">
      {/* Section Title */}
      <div className="container section-title" data-aos="fade-up">
        <h2>Tentang AJUL TARIS</h2>
        <p>Sistem Informasi Manajemen Inventaris Barang Sekolah Modern dan Efisien</p>
      </div>

      <div className="container">
        <div className="row gy-4 align-items-center">
          <div className="col-lg-6 order-1 order-lg-2" data-aos="fade-up" data-aos-delay="100">
            <img src={aboutImg} className="img-fluid rounded shadow" style={{ maxWidth: '85%', height: 'auto', display: 'block', margin: '0 auto' }} alt="Tentang AJUL TARIS" />
          </div>

          <div className="col-lg-6 order-2 order-lg-1 content" data-aos="fade-up" data-aos-delay="200">
            <h3>Solusi Praktis Pengelolaan Aset Sekolah</h3>
            <p className="fst-italic" style={{ color: '#555' }}>
              AJUL TARIS hadir untuk menyederhanakan tata kelola sarana dan prasarana sekolah agar lebih transparan, akurat, dan akuntabel.
            </p>
            <ul className="list-unstyled mt-4">
              <li className="d-flex align-items-start mb-3">
                <i className="bi bi-check-circle text-primary me-2 mt-1" style={{ fontSize: '20px', color: '#03c4eb !important' }}></i>
                <span><strong>Pencatatan Aset Terpusat:</strong> Seluruh inventaris sekolah mulai dari ruang kelas, lab komputer, hingga perpustakaan tercatat secara digital.</span>
              </li>
              <li className="d-flex align-items-start mb-3">
                <i className="bi bi-check-circle text-primary me-2 mt-1" style={{ fontSize: '20px', color: '#03c4eb !important' }}></i>
                <span><strong>Pemantauan Kondisi Cepat:</strong> Pelaporan berkala status kondisi barang (Baik, Rusak Ringan, Rusak Berat) untuk efisiensi pemeliharaan.</span>
              </li>
              <li className="d-flex align-items-start mb-3">
                <i className="bi bi-check-circle text-primary me-2 mt-1" style={{ fontSize: '20px', color: '#03c4eb !important' }}></i>
                <span><strong>Manajemen Peminjaman:</strong> Pencatatan alur keluar-masuk barang pinjaman oleh guru maupun siswa secara rapi dan otomatis.</span>
              </li>
              <li className="d-flex align-items-start mb-3">
                <i className="bi bi-check-circle text-primary me-2 mt-1" style={{ fontSize: '20px', color: '#03c4eb !important' }}></i>
                <span><strong>Laporan Inventarisasi:</strong> Kemudahan pembuatan laporan aset secara cepat dan akurat untuk kebutuhan administrasi sekolah.</span>
              </li>
            </ul>
            <a href="#services" className="read-more d-inline-flex align-items-center mt-3 text-decoration-none" style={{
              background: '#03c4eb',
              color: '#fff',
              padding: '8px 24px',
              borderRadius: '4px',
              fontWeight: '500'
            }}>
              <span>Lihat Fitur</span>
              <i className="bi bi-arrow-right ms-2"></i>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default About;
