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
  note: { heading: string; text: string };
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
    note: {
      heading: 'Reading a portrait sequence',
      text: 'Follow the stonework from the opening walk to the tighter frames. In a wide view the columns set the rhythm. Move closer and the folds of the fabric take over. For a portrait session, one walkable location can give you both kinds of picture.',
    },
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
        caption: 'Gold bangles and the folds of a sari',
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
    note: {
      heading: 'What the canopy frames',
      text: 'Look at the space around the couple. The marigolds give the ceremony its scale, while the warm light draws the eye back to the vows. When planning evening pheras, share the lighting schedule as well as the ceremony time so the two can be considered together.',
    },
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
    note: {
      heading: 'The view from the river',
      text: 'From the water the steps read as one long line along the bank. Before direct light reaches the stone, the difference between the river and the buildings is subtle. Try looking first at the meeting point between the two, then back along the steps.',
    },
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
    note: {
      heading: 'Making space for the haldi',
      text: 'Notice how the yellow of the petals carries across the courtyard. A wide frame leaves room for gestures at the edges. If you’re planning a haldi outdoors, check where the shade will fall at the ceremony hour and leave space around the seats for family to gather.',
    },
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
    note: {
      heading: 'A portrait in open shade',
      text: 'Look at the line from the artisan’s gaze to his hands. The work on the table explains his concentration, and the soft courtyard background leaves the tools in focus. For a portrait that includes a craft or garment, bring the detail you want remembered into the conversation before choosing a backdrop.',
    },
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
    note: {
      heading: 'Where the sky begins',
      text: 'The salt flat leaves very little between the ground and sky. Look at how much of the frame is given to each. Moving that dividing line even a little changes the weight of the scene, especially when the colours are this close together.',
    },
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
    note: {
      heading: 'A pause before leaving',
      text: 'Window light gives this portrait its quiet quality. For a similar moment, set aside a few minutes after dressing and before the family gathers to leave. A clear patch beside a window is often enough, even in a busy room.',
    },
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
    note: {
      heading: 'Seeing distance',
      text: 'Compare the white walls with the mountain shapes behind them. The buildings give the eye a way to measure the distance across the valley. Cover the foreground for a moment and notice how much harder it becomes to judge the scale.',
    },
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
    note: {
      heading: 'A single frame in motion',
      text: 'Look at the repeating spaces between the columns and where the figure breaks that pattern. Walking through a setting gives the hands and shoulders a natural rhythm. Compare this full-length view with the closer portraits in the outdoor sequence.',
    },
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
