import { Link } from 'react-router-dom';
import {
  studioName,
  formatPhone,
  studioContacts,
  studioEmail,
  studioInstagram,
} from '../../data/contacts';

export default function SiteFooter() {
  return (
    <footer className="site-footer mt-auto">
      <div className="page-shell">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" aria-label={`${studioName} home`}>
              <img
                src="/brand/shree-capture-light.png"
                alt={studioName}
                width="920"
                height="267"
                loading="lazy"
              />
            </Link>
            <p>Portrait · Wedding · Travel</p>
          </div>
          <nav aria-label="Footer navigation">
            <Link to="/work">Portfolio</Link>
            <Link to="/about">About the Studio</Link>
            <Link to="/stories">Stories</Link>
            <Link to="/enquiry">Contact the studio ↗</Link>
          </nav>
          <div className="footer-contact">
            {studioContacts.map((contact) => (
              <a key={contact.id} href={`tel:+${contact.phone}`}>
                {contact.name} · {formatPhone(contact.phone)}
              </a>
            ))}
            <a href={`mailto:${studioEmail}`}>{studioEmail}</a>
            <a href={studioInstagram.url} target="_blank" rel="noreferrer">
              {studioInstagram.label}
            </a>
          </div>
        </div>
        <p className="footer-credit">
          © {new Date().getFullYear()} {studioName}
        </p>
      </div>
    </footer>
  );
}
