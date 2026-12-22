import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { preloadPage } from '../../routes';
import { studioName } from '../../data/contacts';

const navigation = [
  { label: 'Home', to: '/' },
  { label: 'Portfolio', to: '/work' },
  { label: 'About', to: '/#about' },
  { label: 'Stories', to: '/stories' },
  { label: 'Packages', to: '/packages' },
  { label: 'Contact', to: '/enquiry' },
];

function warmLink(
  event: React.FocusEvent<HTMLElement> | React.PointerEvent<HTMLElement>,
) {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const link = target.closest('a');
  if (!link || link.origin !== location.origin) return;
  if (
    event.type === 'pointerover' &&
    'pointerType' in event &&
    event.pointerType !== 'mouse'
  )
    return;
  const connection = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  if (connection?.saveData || connection?.effectiveType?.endsWith('2g')) return;
  const path = '/' + link.pathname.slice(import.meta.env.BASE_URL.length);
  if (link.pathname !== location.pathname)
    void preloadPage(path)?.catch(() => {});
}

function Brand() {
  return (
    <Link to="/" aria-label={`${studioName} home`} className="brand-link">
      <img
        className="header-wordmark"
        src="/brand/header-wordmark.webp"
        width="450"
        height="126"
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
  function active(to: string) {
    if (to === '/#about') {
      return pathname === '/' && hash === '#about' ? 'location' : undefined;
    }
    if (to === '/' && hash === '#about') return undefined;
    return (pathname.replace(/\/$/, '') || '/') === to ||
      (to === '/packages' && pathname.startsWith('/packages/'))
      ? 'page'
      : undefined;
  }

  const desktopLink = ({ label, to }: (typeof navigation)[number]) => (
    <Link key={to} className="nav-link" to={to} aria-current={active(to)}>
      {label}
    </Link>
  );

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
    <header
      className="site-header editorial-header"
      onPointerOver={warmLink}
      onFocus={warmLink}
    >
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <div className="header-container">
        <nav
          className="header-navigation header-navigation-left"
          aria-label="Primary navigation"
        >
          {navigation.slice(0, 3).map(desktopLink)}
        </nav>
        <Brand />
        <nav
          className="header-navigation header-navigation-right"
          aria-label="More navigation"
        >
          {navigation.slice(3).map(desktopLink)}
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
                aria-current={active(to)}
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
