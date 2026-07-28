import { useState } from 'react';

function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [status, setStatus] = useState({
    loading: false,
    error: '',
    success: false
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setStatus({ loading: true, error: '', success: false });

    // Mock sending message
    setTimeout(() => {
      setStatus({
        loading: false,
        error: '',
        success: true
      });
      setFormData({ name: '', email: '', subject: '', message: '' });
    }, 1500);
  };

  return (
    <section id="contact" className="contact section">
      {/* Section Title */}
      <div className="container section-title" data-aos="fade-up">
        <h2>Hubungi Kami</h2>
        <p>Hubungi admin AJUL TARIS untuk bantuan teknis atau pengaduan aset sarana prasarana sekolah</p>
      </div>

      <div className="container" data-aos="fade" data-aos-delay="100">
        <div className="row gy-4">
          <div className="col-lg-4">
            <div className="info-item d-flex" data-aos="fade-up" data-aos-delay="200">
              <i className="bi bi-geo-alt flex-shrink-0" style={{ color: '#03c4eb', fontSize: '20px' }}></i>
              <div className="ms-3">
                <h3 style={{ fontSize: '18px', fontWeight: '700' }}>Alamat Sekolah</h3>
                <p style={{ fontSize: '14px', color: '#666' }}>Jl. Pendidikan No. 45, Kecamatan Taris, Kota Ajul, Indonesia</p>
              </div>
            </div>

            <div className="info-item d-flex mt-4" data-aos="fade-up" data-aos-delay="300">
              <i className="bi bi-telephone flex-shrink-0" style={{ color: '#03c4eb', fontSize: '20px' }}></i>
              <div className="ms-3">
                <h3 style={{ fontSize: '18px', fontWeight: '700' }}>Telepon</h3>
                <p style={{ fontSize: '14px', color: '#666' }}>+62 812-3456-7890</p>
              </div>
            </div>

            <div className="info-item d-flex mt-4" data-aos="fade-up" data-aos-delay="400">
              <i className="bi bi-envelope flex-shrink-0" style={{ color: '#03c4eb', fontSize: '20px' }}></i>
              <div className="ms-3">
                <h3 style={{ fontSize: '18px', fontWeight: '700' }}>Email</h3>
                <p style={{ fontSize: '14px', color: '#666' }}>info@ajultaris.sch.id</p>
              </div>
            </div>
          </div>

          <div className="col-lg-8">
            <form onSubmit={handleSubmit} className="php-email-form" data-aos="fade-up" data-aos-delay="200" style={{
              background: '#fff',
              boxShadow: '0px 0px 25px rgba(0, 0, 0, 0.08)',
              padding: '30px',
              borderRadius: '8px'
            }}>
              <div className="row gy-4">
                <div className="col-md-6">
                  <input 
                    type="text" 
                    name="name" 
                    value={formData.name}
                    onChange={handleChange}
                    className="form-control" 
                    placeholder="Nama Lengkap Anda" 
                    required 
                  />
                </div>

                <div className="col-md-6">
                  <input 
                    type="email" 
                    name="email" 
                    value={formData.email}
                    onChange={handleChange}
                    className="form-control" 
                    placeholder="Email Anda" 
                    required 
                  />
                </div>

                <div className="col-md-12">
                  <input 
                    type="text" 
                    name="subject" 
                    value={formData.subject}
                    onChange={handleChange}
                    className="form-control" 
                    placeholder="Subjek / Judul Pesan" 
                    required 
                  />
                </div>

                <div className="col-md-12">
                  <textarea 
                    className="form-control" 
                    name="message" 
                    value={formData.message}
                    onChange={handleChange}
                    rows="6" 
                    placeholder="Isi Pesan Anda..." 
                    required 
                  ></textarea>
                </div>

                <div className="col-md-12 text-center">
                  {status.loading && <div className="d-block mb-3 text-info">Mengirim pesan...</div>}
                  {status.error && <div className="d-block mb-3 text-danger">{status.error}</div>}
                  {status.success && <div className="d-block mb-3 text-success">Pesan Anda telah terkirim. Terima kasih!</div>}

                  <button type="submit" style={{
                    background: '#03c4eb',
                    border: '0',
                    padding: '10px 30px',
                    color: '#fff',
                    transition: '0.4s',
                    borderRadius: '4px'
                  }}>Kirim Pesan</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Contact;
