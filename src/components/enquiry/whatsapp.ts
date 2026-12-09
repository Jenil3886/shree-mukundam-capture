import type { Category } from '../../data/portfolio';

export type ShootDetails = {
  category: Category;
  story?: string;
  city: string;
  date: string;
  requirements: string;
};

export function createEnquiryMessage(
  name: string,
  details: ShootDetails,
): string {
  const lines = [
    `Hello ${name}, I’m enquiring about a ${details.category.toLowerCase()} shoot.`,
  ];
  const fields = [
    ['Story', details.story],
    ['City', details.city],
    ['Preferred date', details.date],
    ['Requirements', details.requirements],
  ];

  for (const [label, input] of fields) {
    const value = input?.trim();
    if (value) lines.push(`${label}: ${value}`);
  }

  lines.push('Please share availability and next steps. Thank you!');
  return lines.join('\n');
}

export function createWhatsAppUrl(phone: string, message: string): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
