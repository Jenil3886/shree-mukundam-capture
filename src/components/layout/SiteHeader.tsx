import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { studioName } from '../../data/contacts';

const navigation = [
  { label: 'Home', to: '/' },
  { label: 'Portfolio', to: '/work' },
  { label: 'About', to: '/#about' },
  { label: 'Stories', to: '/stories' },
  { label: 'Contact', to: '/enquiry' },
];

function Brand() {
  return (
    <Link to="/" aria-label={`${studioName} home`} className="brand-link">
      <img
        className="header-wordmark"
        src="/brand/shree-capture-dark.png"
        width="900"
        height="251"
        alt={studioName}
      />
    </Link>
  );
}

export default function SiteHeader() {
  const { pathname, hash, key } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const openMenu = () => {
    if (!menu.current || menu.current.open) return;
    menu.current.showModal();
    setMenuOpen(true);
  };
  const closeMenu = () => menu.current?.close();
  const active = (path: string) =>
    pathname === path ? ('page' as const) : undefined;

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 768px)');
    const closeOnDesktop = () => {
      if (desktop.matches) menu.current?.close();
    };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  useEffect(() => {
    menu.current?.close();
  }, [key]);

  return (
    <header className="site-header editorial-header">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <div className="header-container">
        <nav
          className="header-navigation header-navigation-left"
          aria-label="Primary navigation"
        >
          <Link className="nav-link" to="/" aria-current={active('/')}>
            Home
          </Link>
          <Link className="nav-link" to="/work" aria-current={active('/work')}>
            Portfolio
          </Link>
        </nav>
        <Brand />
        <nav
          className="header-navigation header-navigation-right"
          aria-label="More navigation"
        >
          <Link className="nav-link" to="/#about">
            About
          </Link>
          <Link
            className="nav-link"
            to="/stories"
            aria-current={active('/stories')}
          >
            Stories
          </Link>
          <Link
            className="nav-link"
            to="/enquiry"
            aria-current={active('/enquiry')}
          >
            Contact
          </Link>
        </nav>
        <button
          type="button"
          ref={menuToggle}
          className="mobile-menu-toggle"
          aria-label="Open navigation"
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          aria-controls="public-navigation"
          onClick={openMenu}
        >
          <span aria-hidden="true" className="mobile-menu-icon" />
        </button>
      </div>
      <dialog
        ref={menu}
        id="public-navigation"
        className="mobile-navigation"
        aria-label="Site navigation"
        onClose={() => {
          setMenuOpen(false);
          menuToggle.current?.focus({ preventScroll: true });
        }}
      >
        <div className="mobile-navigation-inner">
          <button
            type="button"
            className="mobile-menu-close"
            aria-label="Close navigation"
            onClick={closeMenu}
          >
            <span aria-hidden="true" className="mobile-close-icon" />
          </button>
          <nav aria-label="Mobile navigation">
            {navigation.map(({ label, to }) => (
              <Link
                key={to}
                to={to}
                onClick={closeMenu}
                aria-current={
                  to === '/#about'
                    ? pathname === '/' && hash === '#about'
                      ? 'location'
                      : undefined
                    : to === '/' && hash === '#about'
                      ? undefined
                      : active(to)
                }
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </dialog>
    </header>
  );
}
