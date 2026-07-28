import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer id="footer" className="footer dark-background">
      <div className="container">
        <div className="row gy-3">
          <div className="col-lg-6 col-md-6 d-flex">
            <i className="bi bi-geo-alt icon" style={{ color: '#03c4eb' }}></i>
            <div className="address">
              <h4>Alamat</h4>
              <p>Jl. Pendidikan No. 45, Kecamatan Taris</p>
              <p>Kota Ajul, Indonesia</p>
            </div>
          </div>

          <div className="col-lg-6 col-md-6 d-flex justify-content-lg-end justify-content-md-end">
            <div className="d-flex">
              <i className="bi bi-telephone icon" style={{ color: '#03c4eb', marginRight: '10px' }}></i>
              <div>
                <h4>Kontak</h4>
                <p>
                  <strong>Telepon:</strong> <span>+62 812-3456-7890</span><br />
                  <strong>Email:</strong> <span>info@ajultaris.sch.id</span><br />
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container copyright text-center mt-4">
        <p>© <span>Copyright</span> <strong className="px-1 sitename">AJUL TARIS</strong> <span>Semua Hak Dilindungi</span></p>
        <div className="credits">
          Sistem Informasi Inventaris Barang Sekolah
        </div>
      </div>
    </footer>
  );
}

export default Footer;
