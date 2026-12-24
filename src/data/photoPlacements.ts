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
  bundledSizes?: string;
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
    'A seated artisan works with a hand tool at a courtyard table.',
  '/images/work-travel-kutch.jpg':
    'A lone figure crosses the white salt flats under a golden sky in Kutch.',
  '/images/work-wedding-baraat.jpg':
    'A groom adjusts his turban in a mirror before the baraat in Surat.',
  '/images/work-travel-spiti.jpg':
    'Whitewashed monastery buildings and distant mountains in Spiti Valley.',
  '/images/story-portrait-hero.jpg':
    'A woman in a cream sari walks through a sunlit stone colonnade in Ahmedabad.',
  '/images/portrait-3.jpg':
    'A woman in a rust-coloured top smiles against softly lit trees.',
  '/images/portrait-4.jpg':
    'A woman sits on sandstone steps beside bright pink flowers.',
  '/images/portrait-5.jpg':
    'A woman in a dark blue sari rests her hand on a carved pillar.',
  '/images/portrait-6.jpg':
    'A close view of gold bangles and the folded edge of a cream sari.',
  '/images/portrait-7.jpg':
    'A woman stands in a long verandah framed by carved columns.',
  '/images/portrait-8.jpg':
    'A woman laughs in warm light against a blurred garden.',
  '/images/portrait-9.jpg':
    'A seated woman in a pale sari with courtyard lamps glowing behind her.',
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
      // Portrait pairs share the mobile row (32px margins + 10px gap).
      // Keep extra pixels for landscape originals cropped into narrow frames.
      bundledSizes:
        photo.portrait && !photo.fullWidth
          ? '(max-width: 767px) calc(50vw - 12px), min(44vw, 623px)'
          : undefined,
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
