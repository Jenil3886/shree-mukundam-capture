export const studioEmail = 'shreemukundamcapture@gmail.com';
export const studioInstagram = {
  label: '@shreemukundamcapture',
  url: 'https://instagram.com/shreemukundamcapture',
} as const;

export const studioName = 'Shree Capture';
export const studioContacts = [
  { id: 'jenil', name: 'Jenil Gajera', phone: '916351195084' },
  { id: 'darshan', name: 'Darshan Gajera', phone: '919904113173' },
  { id: 'prince', name: 'Prince Gajera', phone: '918347997413' },
] as const;
export type StudioContact = (typeof studioContacts)[number];
export function formatPhone(phone: StudioContact['phone']) {
  return `+${phone.slice(0, 2)} ${phone.slice(2, 7)} ${phone.slice(7)}`;
}
