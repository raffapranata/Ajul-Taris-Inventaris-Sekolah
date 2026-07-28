import { Link } from 'react-router-dom';
import ctaBg from '../../../assets/img/cta-bg.jpg';

function CallToAction() {
  return (
    <section id="call-to-action" className="call-to-action section dark-background">
      {/* Background Image AJUL TARIS */}
      <img src={ctaBg} alt="Call To Action Background" />

      <div className="container">
        <div className="row align-items-center" data-aos="zoom-in" data-aos-delay="100">
          <div className="col-xl-9 text-center text-xl-start">
            <h3 style={{ fontSize: '28px', fontWeight: '700', color: '#fff', marginBottom: '15px' }}>
              Mulai Kelola Inventaris Sekolah Lebih Mudah & Terpantau
            </h3>
            <p style={{ color: '#eee', fontSize: '16px', margin: 0 }}>
              Digitalisasikan pencatatan sarana prasarana sekolah Anda sekarang juga. Minimalkan risiko kehilangan aset, 
              pantau kondisi kerusakan barang secara berkala, dan permudah alur peminjaman barang untuk guru dan staf.
            </p>
          </div>
          <div className="col-xl-3 cta-btn-container text-center mt-4 mt-xl-0">
            <Link 
              className="cta-btn align-middle text-decoration-none" 
              to="/login"
              style={{
                fontFamily: 'var(--heading-font)',
                fontWeight: '500',
                fontSize: '16px',
                letterSpacing: '1px',
                display: 'inline-block',
                padding: '12px 35px',
                borderRadius: '4px',
                transition: '0.5s',
                border: '2px solid #fff',
                color: '#fff'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = '#03c4eb';
                e.target.style.borderColor = '#03c4eb';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'transparent';
                e.target.style.borderColor = '#fff';
              }}
            >
              Masuk
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CallToAction;
