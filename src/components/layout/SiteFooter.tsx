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
      <div className="page-shell flex flex-col gap-5 py-12 md:flex-row md:flex-wrap md:items-center md:justify-between md:py-16">
        <div>
          <img
            src="/brand/wordmark-dark.webp"
            alt={studioName}
            width="920"
            height="267"
            className="mb-5 w-[252px] max-w-full"
          />
          <span className="text-xs text-ivory/75">
            Portrait · Wedding · Travel
          </span>
        </div>
        <div className="flex flex-col gap-2 text-xs text-ivory/75 sm:flex-row sm:flex-wrap sm:gap-x-6">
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
