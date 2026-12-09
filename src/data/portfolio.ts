export const categories = ['Wedding', 'Portrait', 'Travel'] as const;
export type Category = (typeof categories)[number];

export function findCategory(value: string | null): Category | undefined {
  return categories.find(
    (category) => category.toLowerCase() === value?.toLowerCase(),
  );
}

interface GalleryPhoto {
  id: string;
  src: string;
  alt?: string;
  caption?: string;
  portrait?: boolean;
  fullWidth?: boolean;
  compactDesktop?: boolean;
  center?: boolean;
}

export interface Story {
  slug: string;
  title: string;
  category: Category;
  location: string;
  description: string;
  cover: string;
  gallery: GalleryPhoto[];
  frame: 'portrait' | 'wide' | 'landscape' | 'standard';
  crop?: 'top' | 'center';
  cardTitle?: string;
}

const collectionCovers = {
  Wedding: '/images/cover-wedding.jpg',
  Portrait: '/images/cover-portrait.jpg',
  Travel: '/images/cover-travel.jpg',
} as const;

export const stories: Story[] = [
  {
    slug: 'outdoor-portraits',
    title: 'An Outdoor Portrait Session',
    cardTitle: 'Outdoor Portraits',
    category: 'Portrait',
    location: 'Ahmedabad, Gujarat',
    description:
      'A slow afternoon among old stone, soft light, and the small gestures that make a portrait feel like you.',
    cover: collectionCovers.Portrait,
    gallery: [
      {
        id: 'colonnade',
        src: '/images/story-portrait-hero.jpg',
        caption: 'Arriving at the colonnade',
        fullWidth: true,
      },
      {
        id: 'close-up',
        src: '/images/portrait-3.jpg',
        caption: 'Golden-hour close-up',
        portrait: true,
      },
      {
        id: 'pillar',
        src: '/images/portrait-5.jpg',
        caption: 'Quiet pause by the carved pillar',
        portrait: true,
      },
      {
        id: 'sandstone',
        src: '/images/portrait-4.jpg',
        caption: 'Sandstone steps and afternoon shadows',
        fullWidth: true,
      },
      {
        id: 'handloom',
        src: '/images/portrait-6.jpg',
        caption: 'Handloom cotton and antique gold',
        portrait: true,
        compactDesktop: true,
        center: true,
      },
      {
        id: 'verandah',
        src: '/images/portrait-7.jpg',
        caption: 'Along the sunlit verandah',
        compactDesktop: true,
      },
      {
        id: 'candid',
        src: '/images/portrait-8.jpg',
        caption: 'Unposed between frames',
        portrait: true,
        compactDesktop: true,
      },
      {
        id: 'dusk',
        src: '/images/portrait-9.jpg',
        caption: 'Dusk settling into the courtyard',
        compactDesktop: true,
      },
    ],
    frame: 'portrait',
    crop: 'top',
  },
  {
    slug: 'evening-pheras-udaipur',
    title: 'Evening Pheras in Udaipur',
    category: 'Wedding',
    location: 'Udaipur, Rajasthan',
    description:
      'An evening of family, marigold, and vows held close beneath the warm glow of the mandap.',
    cover: collectionCovers.Wedding,
    gallery: [
      { id: 'opening', src: '/images/cover-wedding.jpg', fullWidth: true },
    ],
    frame: 'wide',
  },
  {
    slug: 'dawn-on-the-ghats',
    title: 'Dawn on the Ghats',
    category: 'Travel',
    location: 'Varanasi, Uttar Pradesh',
    description:
      'The city waking along the river, seen from a quiet boat before the first light touches the stone.',
    cover: collectionCovers.Travel,
    gallery: [
      { id: 'opening', src: '/images/cover-travel.jpg', fullWidth: true },
    ],
    frame: 'landscape',
  },
  {
    slug: 'sunlit-courtyard-haldi',
    title: 'Sunlit Courtyard Haldi',
    category: 'Wedding',
    location: 'Surat, Gujarat',
    description:
      'A bright courtyard, marigold petals, and the kind of laughter that fills every corner.',
    cover: '/images/work-wedding-haldi.jpg',
    gallery: [
      { id: 'opening', src: '/images/work-wedding-haldi.jpg', fullWidth: true },
    ],
    frame: 'landscape',
    crop: 'top',
  },
  {
    slug: 'stone-courtyard-artisan',
    title: 'The Stone Courtyard Artisan',
    category: 'Portrait',
    location: 'Ahmedabad, Gujarat',
    description:
      'A portrait shaped by afternoon shade, handmade craft, and an easy conversation.',
    cover: '/images/work-portrait-studio.jpg',
    gallery: [
      {
        id: 'opening',
        src: '/images/work-portrait-studio.jpg',
        portrait: true,
        fullWidth: true,
      },
    ],
    frame: 'portrait',
    crop: 'top',
  },
  {
    slug: 'salt-flats-kutch',
    title: 'Salt Flats at Dusk, Kutch',
    category: 'Travel',
    location: 'Kutch, Gujarat',
    description:
      'Open sky and the quiet geometry of the salt desert as evening settles in.',
    cover: '/images/work-travel-kutch.jpg',
    gallery: [
      {
        id: 'opening',
        src: '/images/work-travel-kutch.jpg',
        portrait: true,
        fullWidth: true,
      },
    ],
    frame: 'portrait',
  },
  {
    slug: 'before-the-baraat-surat',
    title: 'Before the Baraat, Surat',
    category: 'Wedding',
    location: 'Surat, Gujarat',
    description:
      'A few quiet minutes beside the window before the music and the celebration begin.',
    cover: '/images/work-wedding-baraat.jpg',
    gallery: [
      {
        id: 'opening',
        src: '/images/work-wedding-baraat.jpg',
        portrait: true,
        fullWidth: true,
      },
    ],
    frame: 'portrait',
    crop: 'top',
  },
  {
    slug: 'quiet-monasteries-spiti',
    title: 'Quiet Monasteries of Spiti',
    category: 'Travel',
    location: 'Spiti Valley, Himachal Pradesh',
    description:
      'Whitewashed walls and far mountains held in the clear stillness of a high valley morning.',
    cover: '/images/work-travel-spiti.jpg',
    gallery: [
      { id: 'opening', src: '/images/work-travel-spiti.jpg', fullWidth: true },
    ],
    frame: 'standard',
  },
  {
    slug: 'afternoon-colonnade-portraits',
    title: 'Afternoon Colonnade Portraits',
    category: 'Portrait',
    location: 'Ahmedabad, Gujarat',
    description:
      'A walk through a sunlit colonnade, with portraits made between conversation and movement.',
    cover: '/images/story-portrait-hero.jpg',
    gallery: [
      {
        id: 'colonnade',
        src: '/images/story-portrait-hero.jpg',
        fullWidth: true,
      },
    ],
    frame: 'standard',
    crop: 'top',
  },
];

export const collections = {
  Wedding: {
    cover: collectionCovers.Wedding,
    description: 'Intimate rituals & candid celebrations',
  },
  Portrait: {
    cover: collectionCovers.Portrait,
    description: 'Natural-light personal & editorial sessions',
  },
  Travel: {
    cover: collectionCovers.Travel,
    description: 'Quiet places, morning light & stillness',
  },
} satisfies Record<Category, { cover: string; description: string }>;
