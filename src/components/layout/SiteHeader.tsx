import { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { studioName } from '../../data/contacts';

function Brand() {
  return <Link to="/" aria-label={`${studioName} home`} className="brand-link"><img className="header-wordmark" src="/brand/shree-capture-dark.png" width="900" height="251" alt={studioName} /></Link>;
}

export default function SiteHeader() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const closeMenu = () => setMenuOpen(false);
  const active = (path: string) => location.pathname === path ? 'page' as const : undefined;
  return (
    <header className="site-header editorial-header">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="header-container">
        <button type="button" ref={menuToggle} className="mobile-menu-toggle" aria-expanded={menuOpen} aria-controls="public-navigation" onClick={() => setMenuOpen((open) => !open)} onKeyDown={(event) => { if (event.key === 'Escape') closeMenu(); }}>{menuOpen ? 'Close' : 'Menu'} <span aria-hidden="true">{menuOpen ? '×' : '＋'}</span></button>
        <nav className="header-navigation header-navigation-left" aria-label="Primary navigation">
          <Link className="nav-link" to="/" aria-current={active('/')} onClick={closeMenu}>Home</Link>
          <Link className="nav-link" to="/work" aria-current={active('/work')} onClick={closeMenu}>Portfolio</Link>
        </nav>
        <Brand />
        <nav id="public-navigation" className={`header-navigation header-navigation-right ${menuOpen ? 'is-open' : ''}`} aria-label="More navigation" onKeyDown={(event) => { if (event.key === 'Escape') { closeMenu(); menuToggle.current?.focus(); } }}>
          <Link className="nav-link mobile-only-link" to="/" onClick={closeMenu}>Home</Link>
          <Link className="nav-link mobile-only-link" to="/work" onClick={closeMenu}>Portfolio</Link>
          <Link className="nav-link" to="/#about" onClick={closeMenu}>About</Link>
          <Link className="nav-link" to="/stories" aria-current={active('/stories')} onClick={closeMenu}>Stories</Link>
          <Link className="nav-link" to="/enquiry" aria-current={active('/enquiry')} onClick={closeMenu}>Contact</Link>
        </nav>
      </div>
    </header>
  );
}
