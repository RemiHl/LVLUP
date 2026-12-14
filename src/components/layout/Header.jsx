import { useEffect, useLayoutEffect, useState } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { FiSearch, FiMenu, FiX, FiMoon, FiSun } from 'react-icons/fi';
import { useTheme } from '../../contexts/ThemeContext';
import { useSearch } from '../../contexts/SearchContext';
import { motion, AnimatePresence } from 'framer-motion';
import '../../style/Header.css';
import Logo from '../Logo';

const Header = ({ isScrolled }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { searchTerm, setSearchTerm } = useSearch();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.key]);

  useLayoutEffect(() => {
    if (!mobileMenuOpen) return;

    const html = document.documentElement;
    const body = document.body;
    const scrollY = window.scrollY;
    const previousBody = body.getAttribute('style');
    const previousHtml = html.getAttribute('style');
    html.style.overflow = 'hidden';
    html.style.scrollBehavior = 'auto';
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.width = '100%';
    body.style.overflow = 'hidden';

    const desktop = window.matchMedia('(min-width: 1051px)');
    const handleResize = () => {
      if (desktop.matches) setMobileMenuOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    desktop.addEventListener('change', handleResize);
    window.addEventListener('keydown', handleKeyDown);
    handleResize();

    return () => {
      desktop.removeEventListener('change', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
      if (previousBody === null) body.removeAttribute('style');
      else body.setAttribute('style', previousBody);
      if (previousHtml === null) html.removeAttribute('style');
      else html.setAttribute('style', previousHtml);
      html.style.scrollBehavior = 'auto';
      window.scrollTo(0, scrollY);
      if (previousHtml === null) html.removeAttribute('style');
      else html.setAttribute('style', previousHtml);
    };
  }, [mobileMenuOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/search?term=${encodeURIComponent(searchTerm.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  return (
    <header className={`header ${isScrolled ? 'scrolled' : ''}`}>
      <nav className="nav">
        <Link to="/" className="logo" onClick={() => setMobileMenuOpen(false)}>
          <Logo />
        </Link>

        <div className="nav-links">
          <NavLink to="/" end>Accueil</NavLink>
          <NavLink to="/resume" end>Explorer les jeux</NavLink>
          <NavLink to="/lvlup-news" end>LVLUP News</NavLink>
          <NavLink to="/releases" end>Sorties à venir</NavLink>
        </div>

        <div className="right-section">
          <form className="search-form" onSubmit={handleSubmit}>
            <input
              type="text"
              aria-label="Rechercher un article" placeholder="Rechercher un article..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button type="submit" className="search-btn" aria-label="Rechercher">
              <FiSearch />
            </button>
          </form>

          <button onClick={toggleTheme} className="icon-btn" aria-label="Changer de thème">
            {theme === 'dark' ? <FiSun /> : <FiMoon />}
          </button>

          <button onClick={() => setMobileMenuOpen(open => !open)} className="menu-btn" aria-label={mobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={mobileMenuOpen} aria-controls="mobile-navigation">
            {mobileMenuOpen ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-navigation"
            className="mobile-menu"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3 }}
          >
            <div className="mobile-links">
              <Link to="/" onClick={() => setMobileMenuOpen(false)}>Accueil</Link>
              <Link to="/resume" onClick={() => setMobileMenuOpen(false)}>Explorer les jeux</Link>
              <Link to="/lvlup-news" onClick={() => setMobileMenuOpen(false)}>LVLUP News</Link>
              <Link to="/releases" onClick={() => setMobileMenuOpen(false)}>Sorties à venir</Link>
            </div>

            <form className="mobile-search-form" onSubmit={handleSubmit}>
              <input
                type="text"
                aria-label="Rechercher un article" placeholder="Rechercher un article..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button type="submit" className="mobile-search-btn" aria-label="Rechercher">
                <FiSearch />
              </button>
            </form>

          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
