import { signal } from '../../seo/events';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { postJson, studioApi } from '../studio/api';
import { studioContacts, type StudioContact } from '../../data/contacts';
import { createEnquiryMessage, createWhatsAppUrl } from './whatsapp';
import EnquiryIcon from './EnquiryIcon';

type Props = {
  suggestedEvent?: string;
  story?: string;
};

const initialFields = {
  name: '',
  phone: '',
  planning: undefined as string | undefined,
  city: '',
  date: '',
  requirements: '',
};
const fieldDefinitions = [
  {
    name: 'name',
    label: 'Your name',
    autoComplete: 'name',
    required: true,
    maxLength: 100,
  },
  {
    name: 'phone',
    label: 'Phone number',
    type: 'tel',
    autoComplete: 'tel',
    required: true,
    maxLength: 30,
  },
  {
    name: 'planning',
    label: 'What are you planning?',
    placeholder: 'e.g. Ring Ceremony, Baby Shower, Wedding...',
    maxLength: 150,
    wide: true,
  },
  {
    name: 'city',
    label: 'City or location',
    placeholder: 'e.g. Surat',
    required: true,
    maxLength: 100,
  },
  { name: 'date', label: 'Preferred event date', type: 'date', optional: true },
] as const;
type FieldName = keyof typeof initialFields;
type Errors = Partial<Record<FieldName, string>>;

export default function EnquiryForm({ suggestedEvent = '', story }: Props) {
  const [fields, setFields] = useState(initialFields);
  const [recipient, setRecipient] = useState<StudioContact>(studioContacts[0]);
  const pending = useRef(false);
  const confirmationHeading = useRef<HTMLDivElement>(null);
  const requests = useRef(new Map<string, string>());
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<{
    recipient: StudioContact;
    message: string;
  }>();
  const [messageOverride, setMessageOverride] = useState<string>();
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState('');
  useEffect(() => {
    if (confirmation) confirmationHeading.current?.focus();
  }, [confirmation]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current || confirmation) return;
    const form = event.currentTarget;
    const details = {
      category: (fields.planning ?? suggestedEvent).trim(),
      story,
      date: fields.date,
      name: fields.name.trim(),
      phone: fields.phone.trim(),
      city: fields.city.trim(),
      requirements: fields.requirements.trim(),
    };
    const invalid: Errors = {};
    if (!details.name) invalid.name = 'Enter your name.';
    if (
      !/^\+?[\d\s()-]{7,29}$/.test(details.phone) ||
      (details.phone.match(/\d/g)?.length ?? 0) < 7
    )
      invalid.phone = 'Enter a phone number with at least 7 digits.';
    if (!details.city)
      invalid.city = 'Enter the city or location for your shoot.';
    if ((form.elements.namedItem('date') as HTMLInputElement).validity.badInput)
      invalid.date = 'Enter a complete date or leave it blank.';
    setErrors(invalid);
    setError('');
    const first = Object.keys(invalid)[0];
    if (first) {
      requestAnimationFrame(() =>
        (form.elements.namedItem(first) as HTMLElement | null)?.focus(),
      );
      return;
    }

    pending.current = true;
    setSubmitting(true);
    const payload = JSON.stringify(details);
    try {
      const requestId = requests.current.get(payload) ?? crypto.randomUUID();
      requests.current.set(payload, requestId);
      const result = await studioApi<{ submitted?: boolean }>('/enquiries', {
        ...postJson({ ...details, requestId }),
        credentials: 'omit',
      });
      if (!result?.submitted)
        throw new TypeError('Enquiry acknowledgement missing');
      signal('enquiry_saved');
      setConfirmation({
        recipient,
        message: createEnquiryMessage(recipient.name, details),
      });
    } catch (cause) {
      pending.current = false;
      setError(
        cause instanceof TypeError
          ? 'We couldn’t confirm your enquiry. Your details are still here. Please try again.'
          : cause instanceof Error
            ? cause.message
            : 'Could not send your enquiry. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  function changeField(field: FieldName, value: string) {
    setFields((previous) => ({ ...previous, [field]: value }));
    if (errors[field])
      setErrors((previous) => ({ ...previous, [field]: undefined }));
  }

  return (
    <form
      noValidate
      onSubmit={submit}
      className="enquiry-form"
      aria-busy={submitting}
    >
      {!confirmation && (
        <>
          <div className="enquiry-fields">
            {fieldDefinitions.map(({ name, label, ...definition }) => {
              const { optional, wide, ...props } = {
                optional: false,
                wide: false,
                ...definition,
              };
              return (
                <div
                  key={name}
                  className={
                    wide ? 'enquiry-field enquiry-field-wide' : 'enquiry-field'
                  }
                >
                  <label htmlFor={'enquiry-' + name}>
                    {label}
                    {optional && <small>Optional</small>}
                  </label>
                  <input
                    {...props}
                    id={'enquiry-' + name}
                    name={name}
                    className="field"
                    disabled={submitting}
                    value={fields[name] ?? suggestedEvent}
                    aria-invalid={!!errors[name]}
                    aria-describedby={
                      errors[name] ? 'enquiry-' + name + '-error' : undefined
                    }
                    onChange={(event) => changeField(name, event.target.value)}
                  />
                  {errors[name] && (
                    <p
                      role="alert"
                      id={'enquiry-' + name + '-error'}
                      className="enquiry-error"
                    >
                      {errors[name]}
                    </p>
                  )}
                </div>
              );
            })}
            <div className="enquiry-field enquiry-field-wide">
              <label htmlFor="enquiry-requirements">
                Additional details <small>Optional</small>
              </label>
              <textarea
                id="enquiry-requirements"
                name="requirements"
                className="field"
                rows={3}
                maxLength={600}
                disabled={submitting}
                value={fields.requirements}
                onChange={(event) =>
                  changeField('requirements', event.target.value)
                }
                placeholder="Tell us about the occasion or what you have in mind."
              />
            </div>
          </div>
          <fieldset
            className="enquiry-choice-group enquiry-contacts"
            disabled={submitting}
          >
            <legend>Your WhatsApp contact</legend>
            <div className="recipient-options">
              {studioContacts.map((contact) => (
                <label key={contact.id} className="enquiry-choice">
                  <input
                    type="radio"
                    name="recipient"
                    value={contact.id}
                    checked={recipient.id === contact.id}
                    onChange={() => setRecipient(contact)}
                    className="sr-only"
                  />
                  <span className="recipient-card">
                    {contact.name}
                    <span className="enquiry-choice-check">
                      <EnquiryIcon name="check" />
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </>
      )}
      <div className="form-submit">
        {error && (
          <p className="enquiry-error enquiry-submit-error" role="alert">
            {error}
          </p>
        )}
        {confirmation ? (
          <div className="enquiry-confirmation">
            <div
              className="enquiry-confirmation-copy"
              tabIndex={-1}
              ref={confirmationHeading}
            >
              <span className="enquiry-success-icon">
                <EnquiryIcon name="check" />
              </span>
              <h2>Enquiry saved</h2>
              <p>
                Your details have reached the studio. You can continue the
                conversation with {confirmation.recipient.name} on WhatsApp.
              </p>
            </div>
            <a
              href={createWhatsAppUrl(
                confirmation.recipient.phone,
                messageOverride ?? confirmation.message,
              )}
              target="_blank"
              rel="noreferrer"
              className="primary-action enquiry-submit"
            >
              Continue on WhatsApp <EnquiryIcon name="arrow" />
            </a>
            <details className="enquiry-message">
              <summary>Preview or edit WhatsApp message</summary>
              <label className="sr-only" htmlFor="whatsapp-message">
                WhatsApp message
              </label>
              <textarea
                id="whatsapp-message"
                className="field"
                rows={5}
                value={messageOverride ?? confirmation.message}
                onChange={(event) => setMessageOverride(event.target.value)}
              />
              {messageOverride !== undefined && (
                <button
                  type="button"
                  className="enquiry-text-button"
                  onClick={() => setMessageOverride(undefined)}
                >
                  Reset message
                </button>
              )}
            </details>
          </div>
        ) : (
          <>
            <button
              type="submit"
              disabled={submitting}
              className="primary-action enquiry-submit"
            >
              {submitting ? 'Sending enquiry…' : 'Send enquiry'}
              {!submitting && <EnquiryIcon name="arrow" />}
            </button>
            <p className="enquiry-submit-note" role="status">
              {submitting
                ? 'Saving your details with the studio.'
                : 'You can continue on WhatsApp after sending.'}
            </p>
          </>
        )}
      </div>
    </form>
  );
}
