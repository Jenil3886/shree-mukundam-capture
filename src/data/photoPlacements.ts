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
    alt: `${category} photography collection`,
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
      alt: '',
      crop: story.crop ?? 'center',
      mobileRatio: workRatios[story.frame],
      desktopRatio: workRatios[story.frame],
      sizes: `${mobileSize}, ${story.frame === 'wide' ? 800 : story.frame === 'portrait' ? 400 : 600}px`,
    },
    ...story.gallery.map((photo): PhotoPlacement => ({
      id: galleryPhotoId(story.slug, photo.id),
      src: photo.src,
      alt: photo.alt ?? story.title,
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
