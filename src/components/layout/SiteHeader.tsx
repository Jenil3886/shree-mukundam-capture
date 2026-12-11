import { useLayoutEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { studioName } from '../../data/contacts';

function HeaderWordmark() {
  const [unavailable, setUnavailable] = useState(false);
  if (unavailable) {
    // Keep navigation usable when an owner-supplied export is absent.
    // Never substitute an opaque wordmark on the photographic opening.
    return (
      <span className="header-brand-fallback">
        <img
          src="/brand/shree-capture-symbol.png"
          width="240"
          height="198"
          alt=""
        />
        <span>
          Shree
          <br />
          Capture
        </span>
      </span>
    );
  }
  return (
    <img
      className="header-wordmark"
      src="/brand/shree-capture-dark.png"
      width="900"
      height="251"
      loading="eager"
      fetchPriority="high"
      decoding="sync"
      alt=""
      onError={() => setUnavailable(true)}
    />
  );
}

export default function SiteHeader() {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(() => {
    if (window.scrollY > 16) return true;
    try {
      const saved = sessionStorage.getItem(
        `public-scroll:${location.pathname}${location.search}`,
      );
      return saved !== null && Number(saved) > 16;
    } catch {
      return false;
    }
  });
  const [menuOpen, setMenuOpen] = useState(false);
  useLayoutEffect(() => {
    const update = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('pageshow', update);
    const frame = window.requestAnimationFrame(update);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
      window.removeEventListener('pageshow', update);
    };
  }, []);
  const closeMenu = () => setMenuOpen(false);
  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <div className="header-container">
        <Link
          to="/"
          aria-label={`${studioName} home`}
          className="brand-link"
          onClick={closeMenu}
        >
          <HeaderWordmark />
        </Link>
        <button
          type="button"
          className="mobile-menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="public-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') closeMenu();
          }}
        >
          {menuOpen ? 'Close' : 'Menu'}{' '}
          <span aria-hidden="true">{menuOpen ? '×' : '☰'}</span>
        </button>
        <nav
          id="public-navigation"
          aria-label="Primary navigation"
          className={`header-navigation ${menuOpen ? 'is-open' : ''}`}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              closeMenu();
              document
                .querySelector<HTMLButtonElement>('.mobile-menu-toggle')
                ?.focus();
            }
          }}
        >
          <Link
            aria-current={location.pathname === '/work' ? 'page' : undefined}
            className="nav-link"
            to="/work"
            onClick={closeMenu}
          >
            Our Work
          </Link>
          <Link className="nav-link" to="/#about" onClick={closeMenu}>
            About
          </Link>
          <Link
            className="header-enquire"
            to="/enquiry"
            aria-current={location.pathname === '/enquiry' ? 'page' : undefined}
            onClick={closeMenu}
          >
            <span className="header-enquire-label">Enquire</span>
            <span className="header-enquire-arrow" aria-hidden="true">
              ↗
            </span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
