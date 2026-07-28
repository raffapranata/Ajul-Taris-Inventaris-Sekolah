import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  // Scroll handler to add class to header when scrolled down
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 100) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial check
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogoClick = (e) => {
    if (location.pathname === '/') {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
  };

  const isHome = location.pathname === '/';

  return (
    <header 
      id="header" 
      className={`header d-flex align-items-center fixed-top ${scrolled ? 'scrolled' : ''}`}
      style={{
        backgroundColor: scrolled || !isHome ? 'rgba(0, 0, 0, 0.9)' : 'rgba(0, 0, 0, 0.15)',
        transition: '0.3s'
      }}
    >
      <div className="container-fluid container-xl position-relative d-flex align-items-center justify-content-between">
        
        <Link to="/" className="logo d-flex align-items-center text-decoration-none" onClick={handleLogoClick}>
          <h1 className="sitename" style={{ 
            fontFamily: "'Satisfy', cursive", 
            color: '#ffffff', 
            fontSize: '32px', 
            fontWeight: '400', 
            margin: 0,
            textTransform: 'none'
          }}>
            Ajul Taris
          </h1>
        </Link>

        {localStorage.getItem('token') && (
          <div>
            <Link to="/dashboard" className="btn btn-outline-info text-white rounded-pill px-3 py-1 btn-sm">
              <i className="bi bi-speedometer2 me-1"></i> Dashboard
            </Link>
          </div>
        )}

      </div>
    </header>
  );
}

export default Navbar;
