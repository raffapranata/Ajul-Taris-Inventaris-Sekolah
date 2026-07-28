import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import heroBg from '../../../assets/img/julas.jpeg';

function Hero() {
  const words = ["Pendataan Barang", "Monitoring Kondisi", "Pencatatan Peminjaman", "Laporan Cepat"];
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [currentText, setCurrentText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [typingSpeed, setTypingSpeed] = useState(100);

  useEffect(() => {
    let timer;
    const handleTyping = () => {
      const fullWord = words[currentWordIndex];
      if (!isDeleting) {
        // Typing
        setCurrentText(fullWord.substring(0, currentText.length + 1));
        setTypingSpeed(100);

        if (currentText === fullWord) {
          // Pause before deleting
          timer = setTimeout(() => {
            setIsDeleting(true);
          }, 2000);
          return;
        }
      } else {
        // Deleting
        setCurrentText(fullWord.substring(0, currentText.length - 1));
        setTypingSpeed(50);

        if (currentText === '') {
          setIsDeleting(false);
          setCurrentWordIndex((prev) => (prev + 1) % words.length);
        }
      }
    };

    timer = setTimeout(handleTyping, typingSpeed);
    return () => clearTimeout(timer);
  }, [currentText, isDeleting, currentWordIndex]);

  return (
    <section id="hero" className="hero section dark-background">
      {/* Background Image AJUL TARIS */}
      <img 
        src={heroBg} 
        className="hero-bg" 
        style={{ objectFit: 'cover', objectPosition: 'center 65%' }} 
        alt="Hero Background" 
        data-aos="fade-in" 
      />

      <div className="container text-center" data-aos="fade-up" data-aos-delay="100">
        {/* Judul: AJUL TARIS */}
        <h2 style={{ 
          fontFamily: "'Satisfy', cursive", 
          fontSize: '76px', 
          fontWeight: '500', 
          color: '#ffffff',
          textTransform: 'none',
          marginBottom: '15px',
          textShadow: '2px 2px 4px rgba(0, 0, 0, 0.5)'
        }}>
          Ajul Taris
        </h2>
        
        {/* Subjudul: Sistem Informasi Inventaris Barang Sekolah */}
        <p className="mb-2" style={{ fontSize: '24px', fontWeight: '600', color: '#fff' }}>
          Sistem Informasi Inventaris Barang Sekolah
        </p>

        {/* Deskripsi */}
        <p className="mx-auto mb-4" style={{ maxWidth: '800px', fontSize: '18px', lineHeight: '1.6', color: '#ddd' }}>
          Kelola data barang sekolah, kondisi inventaris, peminjaman, dan laporan secara mudah dalam satu sistem digital.
        </p>

        {/* Typing Animation */}
        <p className="mb-4" style={{ fontSize: '20px', fontWeight: '500', color: '#03c4eb' }}>
          Mendukung: <span style={{ borderBottom: '2px solid #03c4eb', paddingBottom: '2px' }}>{currentText}</span>
          <span className="typed-cursor" style={{ animation: 'blink 0.7s infinite' }}>|</span>
        </p>

        <div>
          <Link to={localStorage.getItem('token') ? '/dashboard' : '/login'} className="cta-btn text-decoration-none" style={{ borderRadius: '4px' }}>
            {localStorage.getItem('token') ? 'Buka Dashboard' : 'Masuk'}
          </Link>
        </div>
      </div>
    </section>
  );
}

export default Hero;
