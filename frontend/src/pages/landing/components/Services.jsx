import { Link } from 'react-router-dom';

function Services() {
  const features = [
    {
      icon: "bi-box-seam",
      title: "Pendataan Barang",
      desc: "Mengelola seluruh data inventaris sekolah secara terstruktur dan terdigitalisasi secara real-time.",
    },
    {
      icon: "bi-shield-check",
      title: "Monitoring Kondisi Barang",
      desc: "Mengetahui dan memantau kondisi barang seperti baik, rusak ringan, dan rusak berat untuk pemeliharaan.",
    },
    {
      icon: "bi-arrow-left-right",
      title: "Peminjaman Barang",
      desc: "Mencatat transaksi peminjaman dan pengembalian barang sekolah untuk ketertiban operasional.",
    },
    {
      icon: "bi-file-earmark-bar-graph",
      title: "Laporan Inventaris",
      desc: "Membuat dan mengekspor laporan inventaris secara otomatis dengan lebih mudah, cepat, dan akurat.",
    },
    {
      icon: "bi-tags",
      title: "Pengelompokan Kategori",
      desc: "Mengklasifikasikan aset sekolah berdasarkan jenis seperti Elektronik, Mebel, Buku, dan Alat Laboratorium.",
    },
    {
      icon: "bi-people",
      title: "Akses Multi-user",
      desc: "Mendukung peran multi-user untuk staf sarana prasarana, guru, hingga murid.",
    }
  ];

  return (
    <section id="services" className="services section light-background">
      {/* Section Title */}
      <div className="container section-title" data-aos="fade-up">
        <h2>Fitur Layanan</h2>
        <p>Fitur Utama Website Manajemen Inventaris Sekolah AJUL TARIS</p>
      </div>

      <div className="container">
        <div className="row gy-4">
          {features.map((feature, idx) => (
            <div 
              key={idx} 
              className="col-lg-4 col-md-6 service-item d-flex" 
              data-aos="fade-up" 
              data-aos-delay={(idx + 1) * 100}
            >
              <div className="icon flex-shrink-0" style={{ color: '#03c4eb', fontSize: '28px', marginRight: '15px' }}>
                <i className={`bi ${feature.icon}`}></i>
              </div>
              <div>
                <h4 className="title">
                  <Link to={feature.link} className="stretched-link text-decoration-none">
                    {feature.title}
                  </Link>
                </h4>
                <p className="description" style={{ fontSize: '14px', color: '#666' }}>{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Services;
