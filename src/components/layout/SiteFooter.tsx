import { Link } from 'react-router-dom';
import {
  studioName,
  formatPhone,
  studioContacts,
  studioEmail,
  studioInstagram,
} from '../../data/contacts';

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.8" r=".8" className="footer-icon-dot" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="1.5" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

export default function SiteFooter() {
  const orderedContacts = [...studioContacts].sort((a, b) => {
    const order = ['darshan', 'prince', 'jenil'];
    return order.indexOf(a.id) - order.indexOf(b.id);
  });

  function backToTop() {
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'instant'
      : 'smooth';
    window.scrollTo({ top: 0, behavior });
  }

  return (
    <footer className="site-footer mt-auto">
      <section className="footer-cta" aria-labelledby="footer-cta-title">
        <p className="footer-eyebrow">Every moment has a story</p>
        <h2 id="footer-cta-title">
          Let&apos;s create something
          <br />
          <em>beautiful together.</em>
        </h2>
        <Link className="footer-cta-link" to="/enquiry">
          Get in touch <span aria-hidden="true">↗</span>
        </Link>
      </section>

      <div className="footer-main">
        <div className="footer-main-grid">
          <div className="footer-brand">
            <Link to="/" aria-label={`${studioName} home`}>
              <img
                src="/brand/footer-wordmark.webp"
                alt={studioName}
                width="540"
                height="153"
                loading="lazy"
              />
            </Link>
            <p className="footer-brand-tagline">Photographs, felt for a lifetime.</p>
            <p className="footer-brand-descriptor">Portrait · Wedding · Travel</p>
            <div className="footer-socials" aria-label="Social and email links">
              <a
                href={studioInstagram.url}
                target="_blank"
                rel="noreferrer"
                aria-label={`Instagram ${studioInstagram.label}`}
              >
                <InstagramIcon />
              </a>
              <a href={`mailto:${studioEmail}`} aria-label={`Email ${studioEmail}`}>
                <MailIcon />
              </a>
            </div>
          </div>

          <nav className="footer-explore" aria-label="Footer navigation">
            <h3>Explore</h3>
            <Link to="/">Home</Link>
            <Link to="/work">Portfolio</Link>
            <Link to="/about">About the Studio</Link>
            <Link to="/stories">Stories</Link>
            <Link to="/packages">Packages</Link>
            <Link to="/enquiry">Contact</Link>
          </nav>

          <div className="footer-contact">
            <h3>Let&apos;s connect</h3>
            {orderedContacts.map((contact) => (
              <a key={contact.id} href={`tel:+${contact.phone}`}>
                <span>{contact.name}</span>
                <span>{formatPhone(contact.phone)}</span>
              </a>
            ))}
            <a href={`mailto:${studioEmail}`}>{studioEmail}</a>
            <a href={studioInstagram.url} target="_blank" rel="noreferrer">
              {studioInstagram.label}
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} {studioName}</p>
          <button type="button" onClick={backToTop}>
            Back to top <span aria-hidden="true">↑</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
