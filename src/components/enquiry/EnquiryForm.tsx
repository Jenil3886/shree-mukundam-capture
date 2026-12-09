import { useState } from 'react';
import {
  formatPhone,
  studioContacts,
  type StudioContact,
} from '../../data/contacts';
import { categories, type Category } from '../../data/portfolio';
import {
  createEnquiryMessage,
  createWhatsAppUrl,
  type ShootDetails,
} from './whatsapp';

type Props = {
  category: Category;
  story?: string;
  onCategoryChange: (value: Category) => void;
};

export default function EnquiryForm({
  category,
  story,
  onCategoryChange,
}: Props) {
  const [fields, setFields] = useState({
    city: '',
    date: '',
    requirements: '',
  });
  const [recipient, setRecipient] = useState<StudioContact>(studioContacts[0]);
  const [edit, setEdit] = useState<{ draft: string; text: string }>();
  const draft = createEnquiryMessage(recipient.name, {
    category,
    story,
    ...fields,
  });
  const message = edit?.draft === draft ? edit.text : draft;

  function changeField(
    field: keyof Pick<ShootDetails, 'city' | 'date' | 'requirements'>,
    value: string,
  ) {
    setFields((previous) => ({ ...previous, [field]: value }));
  }

  return (
    <form
      onSubmit={(event) => event.preventDefault()}
      className="flex flex-col gap-6"
    >
      <fieldset>
        <legend className="mb-2 text-xs font-medium">Shoot type</legend>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {categories.map((value) => (
            <label key={value} className="cursor-pointer">
              <input
                type="radio"
                name="category"
                value={value}
                checked={value === category}
                onChange={() => onCategoryChange(value)}
                className="peer sr-only"
              />
              <span className="block rounded-sm border border-outline bg-surface-card py-3 text-center text-sm hover:border-gold peer-checked:border-espresso peer-checked:bg-espresso peer-checked:text-ivory peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">
                {value}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-2 text-xs font-medium">
          City or location
          <input
            className="field text-sm font-normal"
            value={fields.city}
            onChange={(event) => changeField('city', event.target.value)}
            placeholder="e.g., Ahmedabad, Udaipur, Surat"
          />
        </label>
        <label className="flex flex-col gap-2 text-xs font-medium">
          Preferred date (optional)
          <input
            className="field text-sm font-normal"
            value={fields.date}
            onChange={(event) => changeField('date', event.target.value)}
            placeholder="e.g., January 2027"
          />
        </label>
      </div>
      <label className="flex flex-col gap-2 text-xs font-medium">
        Shoot details
        <textarea
          className="field resize-y text-sm font-normal"
          rows={3}
          value={fields.requirements}
          onChange={(event) => changeField('requirements', event.target.value)}
          placeholder="Share a little about the occasion, mood, or timing you have in mind..."
        />
      </label>
      <fieldset>
        <legend className="mb-2 text-xs font-medium">
          Send WhatsApp message to
        </legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {studioContacts.map((contact) => (
            <label key={contact.id} className="cursor-pointer">
              <input
                type="radio"
                name="recipient"
                checked={recipient.id === contact.id}
                onChange={() => setRecipient(contact)}
                className="peer sr-only"
              />
              <span className="flex h-full flex-col gap-1 rounded-sm border border-outline bg-surface-card p-4 hover:border-gold peer-checked:border-espresso peer-checked:bg-surface-low peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">
                <span className="heading-serif text-2xl">{contact.name}</span>
                <span className="text-xs text-on-muted">
                  {formatPhone(contact.phone)} · {contact.focus}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-col gap-2 rounded-sm border border-outline bg-surface-low p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="whatsapp-message" className="kicker">
            WhatsApp Message Preview (Editable)
          </label>
          <span className="text-xs text-on-muted">To: {recipient.name}</span>
        </div>
        <textarea
          id="whatsapp-message"
          className="field resize-y text-sm"
          rows={5}
          value={message}
          onChange={(event) => setEdit({ draft, text: event.target.value })}
        />
      </div>
      <div>
        <a
          href={createWhatsAppUrl(recipient.phone, message)}
          target="_blank"
          rel="noreferrer"
          className="primary-action w-full py-4"
        >
          Continue on WhatsApp
        </a>
        <p className="mt-2 text-center text-xs text-on-muted">
          Review your message in WhatsApp before sending
        </p>
      </div>
    </form>
  );
}
