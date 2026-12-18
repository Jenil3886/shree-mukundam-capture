import { aboutHeroWidths } from './aboutHeroLayout';

type StoryPhoto = {
  src: string;
  alt: string;
  width: number;
  height: number;
  variants?: readonly { src: string; width: number }[];
  avif?: readonly { src: string; width: number }[];
};

type Brother = {
  name: string;
  role: string;
  introduction: string;
  approach: string;
  quote?: string;
  portrait?: StoryPhoto;
};

type ApprovedStory = {
  homepage: {
    heading: [string, string];
    description: string;
    photo?: StoryPhoto;
  };
  hero?: StoryPhoto;
  story: { paragraphs: string[]; photo?: StoryPhoto };
  // Array order determines the editorial portrait order.
  brothers: [Brother, Brother, Brother];
  behind?: readonly StoryPhoto[];
  philosophy: { heading: string; text: string };
  closing: [string, string];
  seo: { title: string; description: string };
};

// Populate only after the owner has signed off on the named profiles, copy and any supplied photographs.
export function approvedAboutStory(): ApprovedStory | null {
  return null;
}

// The owner review runs by default in Vite development. Built sites still
// require a completed, approved story before replacing the public About page.
export const isAboutPreview = import.meta.env.DEV;

export const founderReview = {
  established: 2026,
  headline: ['Three brothers.', 'One vision.', 'Countless stories.'],
  supporting: 'Bound by family. Connected by creativity.',
  closing: ['Family by birth.', 'Storytellers by choice.'],
  homepage: {
    heading: ['Three brothers.', 'One vision.'],
    description:
      'A family behind the lens, bringing photography, cinematography and creative storytelling together since 2026.',
  },
  paragraphs: [
    'Founded in 2026, Shree Capture brings together three brothers with different creative perspectives and a shared vision for storytelling.',
    'Through photography, cinematography and thoughtful editing, we work together to preserve the emotions, connections and fleeting moments that make every celebration unique.',
    'For us, it is more than creating beautiful images. It is about creating memories that feel just as meaningful years later.',
  ],
  profiles: [
    {
      id: 'prince',
      name: 'Prince',
      role: 'Cinematographer & Video Editor',
      introduction:
        'With four years of experience in video editing and two years in cinematography, Prince brings motion, emotion and creative storytelling together through film.',
    },
    {
      id: 'darshan',
      name: 'Darshan',
      role: 'Photographer',
      introduction:
        'With one year of photography experience, Darshan focuses on capturing genuine expressions, meaningful details and moments worth remembering.',
    },
    {
      id: 'jenil',
      name: 'Jenil',
      role: 'Studio Management & Editing',
      introduction:
        'With one year of experience, Jenil brings organisation and creative editing together, supporting the journey from initial conversations to final delivery.',
    },
  ],
} as const;

// The manifest holds dev URLs as strings, so Vite does not emit review images
// as build assets while compiling the development-only branch.
const localArtwork = import.meta.env.DEV
  ? import.meta.glob<Record<string, string>>(
      './about-review-local/heritage/variants.json',
      {
        eager: true,
        import: 'default',
      },
    )['./about-review-local/heritage/variants.json']
  : undefined;

const artworkDetails = {
  courtyard: {
    width: 1677,
    height: 938,
    alt: 'Sepia pencil illustration of three men seated and standing in a heritage courtyard with carved arches.',
  },
  prince: {
    width: 1122,
    height: 1402,
    alt: 'Sepia pencil illustration of a cinematographer operating a cinema camera on a tripod beneath carved arches.',
  },
  darshan: {
    width: 1086,
    height: 1448,
    alt: 'Sepia pencil illustration of a photographer examining a camera beneath carved arches.',
  },
  jenil: {
    width: 1199,
    height: 1312,
    alt: 'Sepia pencil illustration of an editor at a workstation with a film timeline visible on the monitor.',
  },
} as const;

export function getReviewArtwork(
  id: keyof typeof artworkDetails,
): StoryPhoto | undefined {
  const widths = id === 'courtyard' ? aboutHeroWidths : [320, 520, 760];
  const variants = widths.flatMap((width) => {
    const src = localArtwork?.[`${id}-${width}`];
    return src ? [{ src, width }] : [];
  });
  const largest = variants.at(-1);
  return largest
    ? { ...artworkDetails[id], src: largest.src, variants }
    : undefined;
}

// The optional manifest and its source assets are local development inputs.
const localReference = import.meta.env.DEV
  ? import.meta.glob<StoryPhoto>('./about-review-local/hero.json', {
      eager: true,
      import: 'default',
    })['./about-review-local/hero.json']
  : undefined;

export function getAboutStory() {
  const story = approvedAboutStory();
  const preview = isAboutPreview;
  return {
    story,
    preview,
    reference: preview ? localReference : undefined,
    visible: Boolean(story || preview),
  };
}

export type { StoryPhoto };
