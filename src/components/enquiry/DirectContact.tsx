import {
  formatPhone,
  studioContacts,
  studioEmail,
  studioInstagram,
} from '../../data/contacts';

export default function DirectContact() {
  return (
    <aside className="flex min-w-0 flex-col gap-5 border border-outline bg-surface-low p-5 md:p-8">
      <div className="border-b border-outline pb-4">
        <p className="kicker">Direct Contact</p>
        <h2 className="heading-serif mt-1 text-2xl md:text-3xl">
          Call or write directly
        </h2>
      </div>
      <div className="space-y-5">
        {studioContacts.map((contact) => (
          <div
            key={contact.id}
            className="flex flex-col gap-1 border-l-2 border-gold pl-4"
          >
            <span className="text-xs uppercase tracking-widest text-on-muted">
              {contact.name}
            </span>
            <a href={`tel:+${contact.phone}`} className="hover:text-gold-ink">
              {formatPhone(contact.phone)}
            </a>
          </div>
        ))}
        <div className="border-t border-outline pt-4">
          <span className="text-xs uppercase tracking-widest text-on-muted">
            Email
          </span>
          <a
            href={`mailto:${studioEmail}`}
            className="mt-1 block break-words text-sm hover:text-gold-ink"
          >
            {studioEmail}
          </a>
        </div>
        <div>
          <span className="text-xs uppercase tracking-widest text-on-muted">
            Instagram
          </span>
          <a
            href={studioInstagram.url}
            target="_blank"
            rel="noreferrer"
            className="mt-1 block text-sm underline decoration-gold underline-offset-4"
          >
            {studioInstagram.label}
          </a>
        </div>
      </div>
    </aside>
  );
}
