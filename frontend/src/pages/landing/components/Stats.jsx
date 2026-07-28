import { Link } from 'react-router-dom';

function Stats() {
  const stats = [
    {
      colorClass: "orange",
      icon: "bi-box-seam",
      count: "320 Unit",
      label: "Total Barang",
      desc: "Jumlah aset sarana prasarana sekolah yang terdaftar aktif dalam sistem."
    },
    {
      colorClass: "green",
      icon: "bi-check-circle-fill",
      count: "285 Unit",
      label: "Barang Kondisi Baik",
      desc: "Aset dalam kondisi prima dan siap digunakan untuk kegiatan belajar mengajar."
    },
    {
      colorClass: "blue",
      icon: "bi-exclamation-triangle-fill",
      count: "25 Unit",
      label: "Rusak Ringan",
      desc: "Aset yang membutuhkan perbaikan kecil namun masih dapat difungsikan."
    },
    {
      colorClass: "red",
      icon: "bi-x-circle-fill",
      count: "10 Unit",
      label: "Rusak Berat",
      desc: "Aset tidak layak pakai yang sedang diajukan untuk perbaikan atau penghapusan."
    }
  ];

  return (
    <section id="features" className="features section">
      {/* Section Title */}
      <div className="container section-title" data-aos="fade-up">
        <h2>Statistik Inventaris</h2>
        <p>Ringkasan Status dan Kondisi Aset Sekolah AJUL TARIS Terkini</p>
      </div>

      <div className="container">
        <div className="row gy-4">
          {stats.map((stat, idx) => (
            <div 
              key={idx} 
              className="col-xl-3 col-md-6" 
              data-aos="zoom-in" 
              data-aos-delay={(idx + 1) * 100}
            >
              <div className={`feature-box ${stat.colorClass}`} style={{
                textAlign: 'center',
                padding: '30px 20px',
                borderRadius: '8px',
                background: '#fff',
                boxShadow: '0 5px 25px rgba(0, 0, 0, 0.08)',
                height: '100%'
              }}>
                <i className={`bi ${stat.icon}`} style={{ fontSize: '36px', marginBottom: '15px', display: 'inline-block' }}></i>
                <h3 style={{ fontSize: '32px', fontWeight: '700', margin: '10px 0' }}>{stat.count}</h3>
                <h4 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '10px' }}>{stat.label}</h4>
                <p style={{ fontSize: '14px', color: '#666', margin: 0 }}>{stat.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="text-center mt-5">
          <Link to="/dashboard" className="read-more d-inline-flex align-items-center text-decoration-none" style={{
            background: '#03c4eb',
            color: '#fff',
            padding: '10px 28px',
            borderRadius: '4px',
            fontWeight: '500'
          }}>
            <span>Selengkapnya di Dashboard</span>
            <i className="bi bi-arrow-right ms-2"></i>
          </Link>
        </div>
      </div>
    </section>
  );
}

export default Stats;
