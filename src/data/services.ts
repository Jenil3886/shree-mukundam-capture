export const services = [
  {
    path: '/services/wedding-photography',
    category: 'Wedding',
    label: 'Wedding photography',
    title: 'Wedding Photography in Surat & Cinematic Films',
    description:
      'Explore a Surat haldi and a quiet moment before the baraat. Plan wedding photography and cinematic film coverage with the three brothers at Shree Capture.',
    featured: 'sunlit-courtyard-haldi',
  },
  {
    path: '/services/portrait-photography',
    category: 'Portrait',
    label: 'Portrait photography',
    title: 'Portrait & Pre-Wedding Photography in Surat',
    description:
      'Plan a natural-light portrait, engagement or pre-wedding shoot in Surat with Shree Capture. View an outdoor session and discuss timing, light and location.',
    featured: 'outdoor-portraits',
  },
] as const;
export type Service = (typeof services)[number];
