export type ShootDetails = {
  category: string;
  name: string;
  phone: string;
  city: string;
  date: string;
  requirements: string;
};

export function createEnquiryMessage(
  name: string,
  details: ShootDetails,
): string {
  const firstName = name.trim().split(/\s+/)[0] || name.trim();
  const fields: Array<[string, string]> = [
    ['Name', details.name],
    ['Phone', details.phone],
    ['Event or service', details.category],
    ['Location', details.city],
    ['Preferred Date', formatPreferredDate(details.date)],
    ['Additional details', details.requirements],
  ];
  const providedFields = fields.flatMap(([label, input]) => {
    const value = input.trim();
    return value ? [`*${label}:* ${value}`] : [];
  });
  const paragraphs = [
    `Hello ${firstName},`,
    'I came across Shree Capture and would love to know more about your photography services.',
  ];

  if (providedFields.length) {
    paragraphs.push(
      `Here are my shoot requirements:\n\n${providedFields.join('\n')}`,
    );
  }

  paragraphs.push(
    "I'd love to know about your availability, packages, and how we can take this forward.",
    'Looking forward to connecting with you!',
    '_Enquiry via Shree Capture Website_',
  );
  return paragraphs.join('\n\n');
}

function formatPreferredDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return '';
  const [, year, month, day] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  if (
    date.getFullYear() !== Number(year) ||
    date.getMonth() !== Number(month) - 1 ||
    date.getDate() !== Number(day)
  ) {
    return '';
  }

  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function createWhatsAppUrl(phone: string, message: string): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function createPackageEnquiryMessage(
  name: string,
  quotationUrl: string,
  price?: string,
): string {
  return [
    'Hello Shree Capture,',
    "I'd like to discuss and customize the following photography package.",
    [
      `*Package:* ${name}`,
      ...(price ? [`*Package Price:* ${price}`] : []),
    ].join('\n'),
    `*Quotation Link:*\n${quotationUrl}`,
    'Please let me know the available customization options.',
  ].join('\n\n');
}
