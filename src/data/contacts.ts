export const studioEmail = 'shreemukundamcapture@gmail.com';
export const studioInstagram = {
  label: '@shreemukundamcapture',
  url: 'https://instagram.com/shreemukundamcapture',
} as const;

export const studioContacts = [
  {
    id: 'darshan',
    name: 'Darshan Gajera',
    phone: '919904113173',
    focus: 'Portrait & Wedding',
    bio: 'Leads natural-light portrait sessions and intimate wedding storytelling with a calm, unobtrusive presence.',
  },
  {
    id: 'prince',
    name: 'Prince Gajera',
    phone: '918347997413',
    focus: 'Wedding & Travel',
    bio: 'Focuses on documentary wedding rituals, architectural framing, and quiet travel essays across India.',
  },
] as const;

export type StudioContact = (typeof studioContacts)[number];

export function formatPhone(phone: StudioContact['phone']) {
  return `+${phone.slice(0, 2)} ${phone.slice(2)}`;
}
