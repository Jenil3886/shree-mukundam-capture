import { useRef, useState, type FormEvent } from 'react';
import { postJson, studioApi } from '../studio/api';
import {
  formatPhone,
  studioContacts,
  type StudioContact,
} from '../../data/contacts';
import { categories, type Category } from '../../data/portfolio';
import { createEnquiryMessage, createWhatsAppUrl } from './whatsapp';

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
    name: '',
    phone: '',
    city: '',
    date: '',
    requirements: '',
  });
  const [recipient, setRecipient] = useState<StudioContact>(studioContacts[0]);
  const pending = useRef(false);
  const retry = useRef<{ payload: string; id: string }>(undefined);
  const [submitting, setSubmitting] = useState(false);
  const [savedPayload, setSavedPayload] = useState('');
  const [error, setError] = useState('');
  const [messageOverride, setMessageOverride] = useState<string>();
  const draft = createEnquiryMessage(recipient.name, {
    category,
    ...fields,
  });
  const message = messageOverride ?? draft;
  const details = { category, story, ...fields };
  const payload = JSON.stringify(details);
  const saved = savedPayload === payload;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current || saved) return;
    pending.current = true;
    setSubmitting(true);
    setError('');
    try {
      const requestId =
        retry.current?.payload === payload
          ? retry.current.id
          : crypto.randomUUID();
      retry.current = { payload, id: requestId };
      await studioApi('/enquiries', {
        ...postJson({ ...details, requestId }),
        credentials: 'omit',
      });
      setSavedPayload(payload);
    } catch (cause) {
      setError(
        cause instanceof TypeError
          ? 'Could not confirm your enquiry. Check your connection and submit again. Your details are still here.'
          : cause instanceof Error
            ? cause.message
            : 'Could not submit your enquiry. Please try again.',
      );
    } finally {
      pending.current = false;
      setSubmitting(false);
    }
  }

  function changeField(field: keyof typeof fields, value: string) {
    setFields((previous) => ({ ...previous, [field]: value }));
  }

  return (
    <form onSubmit={submit} className="enquiry-form" aria-busy={submitting}>
      <section className="form-chapter" aria-labelledby="shoot-details-heading">
        <h2 id="shoot-details-heading">Your shoot</h2>
        <fieldset disabled={submitting}>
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
                  className="sr-only"
                />
                <span className="shoot-type-option">{value}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-xs font-medium">
            Your name
            <input
              autoComplete="name"
              required
              maxLength={100}
              className="field text-sm font-normal"
              disabled={submitting}
              value={fields.name}
              onChange={(event) => changeField('name', event.target.value)}
            />
          </label>
          <label className="flex flex-col gap-2 text-xs font-medium">
            Phone number
            <input
              type="tel"
              autoComplete="tel"
              required
              minLength={7}
              maxLength={30}
              className="field text-sm font-normal"
              disabled={submitting}
              value={fields.phone}
              onChange={(event) => changeField('phone', event.target.value)}
            />
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-xs font-medium">
            City or location
            <input
              className="field text-sm font-normal"
              required
              maxLength={100}
              disabled={submitting}
              value={fields.city}
              onChange={(event) => changeField('city', event.target.value)}
              placeholder="e.g., Ahmedabad, Udaipur, Surat"
            />
          </label>
          <label className="flex flex-col gap-2 text-xs font-medium">
            Preferred date (optional)
            <input
              className="field text-sm font-normal"
              disabled={submitting}
              value={fields.date}
              onChange={(event) => changeField('date', event.target.value)}
              type="date"
            />
          </label>
        </div>
        <label className="flex flex-col gap-2 text-xs font-medium">
          Shoot details
          <textarea
            className="field resize-y text-sm font-normal"
            rows={3}
            maxLength={600}
            disabled={submitting}
            value={fields.requirements}
            onChange={(event) =>
              changeField('requirements', event.target.value)
            }
            placeholder="Share a little about the occasion, mood, or timing you have in mind..."
          />
        </label>
      </section>
      <section
        className="form-chapter contact-preference"
        aria-labelledby="contact-preference-heading"
      >
        <h2 id="contact-preference-heading">Your studio contact</h2>
        <fieldset disabled={submitting}>
          <legend className="mb-2 text-xs font-medium">
            Send WhatsApp message to
          </legend>
          <div className="recipient-options">
            {studioContacts.map((contact) => (
              <label key={contact.id} className="recipient-option">
                <input
                  type="radio"
                  name="recipient"
                  checked={recipient.id === contact.id}
                  onChange={() => setRecipient(contact)}
                  className="sr-only"
                />
                <span className="recipient-card">
                  <span className="recipient-name">{contact.name}</span>
                  <span className="recipient-phone">
                    {formatPhone(contact.phone)}
                  </span>
                  <span className="recipient-check" aria-hidden="true" />
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="message-draft">
          <div className="message-draft-header">
            <label htmlFor="whatsapp-message" className="message-draft-label">
              Your WhatsApp message
            </label>
            <div className="message-draft-actions">
              <span className="message-draft-recipient">
                To: {recipient.name}
              </span>
              {messageOverride !== undefined && (
                <button
                  type="button"
                  disabled={submitting}
                  className="message-draft-reset"
                  onClick={() => setMessageOverride(undefined)}
                  aria-label="Reset WhatsApp message using the latest enquiry details"
                >
                  Reset message
                </button>
              )}
            </div>
          </div>
          <textarea
            id="whatsapp-message"
            className="field resize-y text-sm"
            rows={4}
            disabled={submitting}
            value={message}
            onChange={(event) => setMessageOverride(event.target.value)}
          />
        </div>
      </section>
      <div className="form-submit">
        {error && (
          <p className="mb-2 text-sm text-status-error" role="alert">
            {error}
          </p>
        )}
        {saved ? (
          <>
            <p className="mb-2 text-sm" role="status">
              Enquiry saved. Open WhatsApp to send your message.
            </p>
            <a
              href={createWhatsAppUrl(recipient.phone, message)}
              target="_blank"
              rel="noreferrer"
              className="primary-action w-full py-4"
            >
              Open WhatsApp
            </a>
          </>
        ) : (
          <>
            <button
              type="submit"
              disabled={submitting}
              className="primary-action w-full py-4"
            >
              {submitting ? 'Submitting…' : 'Submit enquiry'}
            </button>
            <p className="mt-2 text-center text-xs text-on-muted">
              Sends your details to the studio, then gives you the option to
              open WhatsApp.
            </p>
          </>
        )}
      </div>
    </form>
  );
}
