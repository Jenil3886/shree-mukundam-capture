import {
  formatPhone,
  studioContacts,
  studioEmail,
  studioInstagram,
} from '../../data/contacts';
import EnquiryIcon from './EnquiryIcon';

const studio = studioContacts[0];
const channels = [
  {
    icon: 'phone',
    label: 'Call the studio',
    href: 'tel:+' + studio.phone,
    detail: formatPhone(studio.phone),
  },
  {
    icon: 'chat',
    label: 'WhatsApp',
    href: 'https://wa.me/' + studio.phone,
    external: true,
  },
  {
    icon: 'mail',
    label: 'Email',
    href: 'mailto:' + studioEmail,
  },
  {
    icon: 'instagram',
    label: 'Instagram',
    href: studioInstagram.url,
    external: true,
  },
] as const;

export default function DirectContact() {
  return (
    <aside className="enquiry-direct" aria-labelledby="enquiry-direct-title">
      <h2 id="enquiry-direct-title">Contact us directly</h2>
      <ul>
        {channels.map((channel) => (
          <li key={channel.icon}>
            <a
              href={channel.href}
              {...('external' in channel && {
                target: '_blank',
                rel: 'noreferrer',
              })}
            >
              <span className="enquiry-channel-icon">
                <EnquiryIcon name={channel.icon} />
              </span>
              <span>
                <strong>{channel.label}</strong>
                {'detail' in channel && <small>{channel.detail}</small>}
              </span>
              <span className="enquiry-channel-arrow">
                <EnquiryIcon name="arrow" />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}
