import {
  formatPhone,
  studioContacts,
  studioEmail,
  studioInstagram,
} from '../../data/contacts';

export default function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-outline">
      <div className="page-shell flex flex-col gap-5 py-8 md:flex-row md:flex-wrap md:items-center md:justify-between md:py-10">
        <div>
          <span className="block font-display text-lg">
            Shree Mukundam Capture
          </span>
          <span className="text-xs text-on-muted">
            Portrait · Wedding · Travel
          </span>
        </div>
        <div className="flex flex-col gap-2 text-xs text-on-muted sm:flex-row sm:flex-wrap sm:gap-x-6">
          {studioContacts.map((contact) => (
            <a key={contact.id} href={`tel:+${contact.phone}`}>
              {contact.name}: {formatPhone(contact.phone)}
            </a>
          ))}
          <a href={`mailto:${studioEmail}`}>{studioEmail}</a>
          <a
            className="underline decoration-gold underline-offset-4"
            href={studioInstagram.url}
            target="_blank"
            rel="noreferrer"
          >
            {studioInstagram.label}
          </a>
        </div>
      </div>
    </footer>
  );
}
