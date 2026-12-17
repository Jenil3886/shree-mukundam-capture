import {
  categories,
  collections,
  stories,
  type Category,
} from './portfolio.js';

export const cropPositions = [
  'top',
  'center',
  'bottom',
  'left',
  'right',
] as const;
export type CropPosition = (typeof cropPositions)[number];
export const maxPhotoBytes = 8 * 1024 * 1024;

export interface PhotoPlacement {
  id: string;
  src: string;
  alt: string;
  crop: CropPosition;
  mobileRatio: number;
  desktopRatio: number;
  sizes: string;
}

export interface SavedPhoto {
  id: string;
  src: string;
  publicId?: string;
  width: number;
  height: number;
  alt: string;
  crop: CropPosition;
  revision: number;
  variants?: { width: number; src: string }[];
}

export const collectionPhotoId = (category: Category) =>
  `home:collection:${category.toLowerCase()}`;
export const storyCoverId = (slug: string) => `work:${slug}:cover`;
export const galleryPhotoId = (slug: string, id: string) =>
  `story:${slug}:${id}`;

const workRatios = {
  portrait: 3 / 4,
  wide: 16 / 10,
  landscape: 3 / 2,
  standard: 4 / 3,
};
const mobileSize = '(max-width: 767px) calc(100vw - 40px)';

const bundledAlt: Record<string, string> = {
  '/images/cover-wedding.jpg':
    'A couple sits beneath a marigold canopy during their evening wedding ceremony in Udaipur.',
  '/images/cover-portrait.jpg':
    'A woman in a cream sari beside a carved stone archway in Ahmedabad.',
  '/images/cover-travel.jpg': 'Soft morning light over the ghats in Varanasi.',
  '/images/work-wedding-haldi.jpg':
    'A sunlit haldi celebration with marigold decorations in Surat.',
  '/images/work-portrait-studio.jpg':
    'A woman in a cream sari stands beside a carved stone pillar in Ahmedabad.',
  '/images/work-travel-kutch.jpg':
    'An open salt flat and softly lit sky at dusk in Kutch.',
  '/images/work-wedding-baraat.jpg':
    'A quiet portrait by the window before the baraat in Surat.',
  '/images/work-travel-spiti.jpg':
    'Whitewashed monastery buildings and distant mountains in Spiti Valley.',
  '/images/story-portrait-hero.jpg':
    'A woman in a cream sari walks through a sunlit stone colonnade in Ahmedabad.',
  '/images/portrait-3.jpg': 'A close-up portrait in soft golden-hour light.',
  '/images/portrait-4.jpg':
    'Light and shadows fall across sandstone steps during an outdoor portrait session.',
  '/images/portrait-5.jpg': 'A portrait beside a carved stone pillar.',
  '/images/portrait-6.jpg':
    'Handloom fabric and antique-gold details in a portrait.',
  '/images/portrait-7.jpg': 'A portrait along the sunlit verandah.',
  '/images/portrait-8.jpg':
    'An unposed portrait between frames at the colonnade.',
  '/images/portrait-9.jpg':
    'A final portrait as dusk settles over the courtyard.',
};

const placements: PhotoPlacement[] = [
  {
    id: 'home:hero',
    src: '/images/hero-bride-father.jpg',
    alt: 'Quiet candid moment between an Indian bride and her father before the wedding ceremony',
    crop: 'top',
    mobileRatio: 4 / 3,
    desktopRatio: 3 / 2,
    sizes: `${mobileSize}, 680px`,
  },
  ...categories.map((category): PhotoPlacement => ({
    id: collectionPhotoId(category),
    src: collections[category].cover,
    alt:
      bundledAlt[collections[category].cover] ??
      `${category} photography collection`,
    crop: category === 'Portrait' ? 'top' : 'center',
    mobileRatio:
      category === 'Portrait' ? 3 / 4 : category === 'Travel' ? 3 / 2 : 16 / 9,
    desktopRatio: category === 'Portrait' ? 3 / 4 : 16 / 9,
    sizes: `${mobileSize}, ${category === 'Portrait' ? 480 : 680}px`,
  })),
  ...stories.flatMap((story): PhotoPlacement[] => [
    {
      id: storyCoverId(story.slug),
      src: story.cover,
      alt: bundledAlt[story.cover] ?? story.title,
      crop: story.crop ?? 'center',
      mobileRatio: workRatios[story.frame],
      desktopRatio: workRatios[story.frame],
      sizes: `${mobileSize}, ${story.frame === 'wide' ? 800 : story.frame === 'portrait' ? 400 : 600}px`,
    },
    ...story.gallery.map((photo): PhotoPlacement => ({
      id: galleryPhotoId(story.slug, photo.id),
      src: photo.src,
      alt: photo.alt ?? bundledAlt[photo.src] ?? photo.caption ?? story.title,
      crop: photo.center ? 'center' : 'top',
      mobileRatio: photo.portrait ? 3 / 4 : 3 / 2,
      desktopRatio: photo.compactDesktop
        ? 4 / 3
        : photo.portrait
          ? 3 / 4
          : 3 / 2,
      sizes: `${mobileSize}, ${photo.fullWidth ? 1184 : 580}px`,
    })),
  ]),
];

export const photoPlacements = Object.fromEntries(
  placements.map((placement) => [placement.id, placement]),
);

export function photoAlt(placement: PhotoPlacement, saved?: SavedPhoto) {
  return saved && saved.revision > 0
    ? saved.alt.trim() || placement.alt
    : placement.alt;
}
