import { services } from '../data/services';
import { bundledDimensions } from '../data/photoVariants';
import { approvedAboutStory } from '../data/aboutStory';
import {
  studioContacts,
  studioEmail,
  studioInstagram,
  studioName,
} from '../data/contacts';
import {
  photoPlacements,
  storyCoverId,
  galleryPhotoId,
  collectionPhotoId,
} from '../data/photoPlacements';
import { stories } from '../data/portfolio';

const origin = new URL(
  import.meta.env.VITE_SITE_URL || 'https://shree-capture.onrender.com',
);
if (
  origin.protocol !== 'https:' ||
  /^(localhost|.*\.localhost|127\..*|\[::1\])$/.test(origin.hostname) ||
  origin.href !== origin.origin + '/'
) {
  throw new Error('VITE_SITE_URL must be a bare HTTPS origin.');
}
const absolute = (path: string) => new URL(path, origin).href;
const organization = absolute('/#studio');
const website = absolute('/#website');

const approvedAbout = approvedAboutStory();

const pages = {
  '/': {
    title: 'Photography & Cinematography Studio in Surat',
    description:
      'Three brothers behind Shree Capture photograph weddings and portraits and create cinematic films in Surat, Gujarat. Explore our work and enquire about your date.',
    image: photoPlacements['home:hero'],
    label: 'Home',
  },
  '/work': {
    title: 'Wedding & Portrait Photography Portfolio',
    description:
      'Explore Shree Capture’s portfolio of Indian weddings, portraits and travel photography. Browse by collection and view the galleries.',
    image: photoPlacements[storyCoverId('evening-pheras-udaipur')],
    label: 'Portfolio',
  },
  '/stories': {
    title: 'Wedding, Portrait & Travel Photo Stories',
    description:
      'Read the stories behind Shree Capture’s photographs, from evening pheras in Udaipur to quiet portraits and journeys across India.',
    image: photoPlacements[storyCoverId('dawn-on-the-ghats')],
    label: 'Stories',
  },
  '/about': {
    title:
      approvedAbout?.seo.title ??
      'About the Three Brothers Behind Our Surat Studio',
    description:
      approvedAbout?.seo.description ??
      'Meet Shree Capture, a photography and cinematography studio founded by three brothers serving Surat, Gujarat. Discover how we approach family celebrations.',
    image: approvedAbout?.hero ?? photoPlacements['home:hero'],
    label: 'About',
  },
  '/packages': {
    title: 'Wedding Photography Packages in Surat',
    description:
      'Compare wedding coverage, teams and deliverables with Shree Capture. Request a custom photography quotation for your functions in Surat.',
    image: photoPlacements[storyCoverId('sunlit-courtyard-haldi')],
    label: 'Packages',
  },
  '/enquiry': {
    title: 'Contact Our Surat Photography Team',
    description:
      'Call, WhatsApp or send Shree Capture an enquiry about a wedding, film, portrait session or event in Surat. Share your date and location to check availability.',
    image: photoPlacements[collectionPhotoId('Portrait')],
    label: 'Enquiry',
  },
} as const;

export const publicRoutes = [
  ...Object.keys(pages),
  ...services.map((service) => service.path),
  ...stories.map((story) => '/story/' + story.slug),
];
export const privateLogin = '/studio/login';
export const sharedPackages = '/packages/shared';

type HeadTag = {
  tag: 'title' | 'meta' | 'link' | 'script';
  attributes?: Record<string, string>;
  text?: string;
};

export function normalizePath(path: string) {
  return path.replace(/\/+$/, '') || '/';
}

export function headTags(
  pathname: string,
  { privateBuild = false, editing = false, aboutPreview = false } = {},
): HeadTag[] {
  const path = normalizePath(pathname);
  const login = path === privateLogin;
  const story = stories.find((item) => path === '/story/' + item.slug);
  const service = services.find((item) => item.path === path);
  const page = service
    ? { ...service, image: photoPlacements[storyCoverId(service.featured)] }
    : Object.hasOwn(pages, path)
      ? pages[path as keyof typeof pages]
      : undefined;
  const meta = (name: string, content: string): HeadTag => ({
    tag: 'meta',
    attributes: { name, content },
  });
  const title = (description: string): HeadTag => ({
    tag: 'title',
    text: description + ' | ' + studioName,
  });
  if (aboutPreview) {
    return [title('About Story Preview'), meta('robots', 'noindex, nofollow')];
  }
  if (path === sharedPackages) {
    return [title('Sample Quotation'), meta('robots', 'noindex, nofollow')];
  }
  if (privateBuild || editing || login || (!page && !story)) {
    return [
      title(
        login
          ? 'Studio Sign In'
          : privateBuild || editing
            ? 'Portfolio Editor'
            : 'Page Not Found',
      ),
      meta('robots', 'noindex, nofollow'),
    ];
  }

  const description = story
    ? story.description + ' Photographed in ' + story.location + '.'
    : page!.description;
  const heading = story ? story.title + ' · ' + story.location : page!.title;
  const image = story
    ? story.gallery[0]
      ? photoPlacements[galleryPhotoId(story.slug, story.gallery[0].id)]
      : photoPlacements[storyCoverId(story.slug)]
    : page!.image;
  const canonical = absolute(path);
  const dimensions = bundledDimensions(image.src);
  const pixels = (value: number) => ({
    '@type': 'QuantitativeValue',
    value,
    unitText: 'pixels',
  });
  const photo = {
    '@type': 'ImageObject',
    '@id': canonical + '#primaryimage',
    contentUrl: absolute(image.src),
    description: image.alt,
    ...(dimensions?.height
      ? { width: pixels(dimensions.width), height: pixels(dimensions.height) }
      : {}),
  };
  const areaServed = {
    '@type': 'City',
    name: 'Surat',
    containedInPlace: { '@type': 'State', name: 'Gujarat' },
  };
  const business = {
    '@type': 'Organization',
    '@id': organization,
    name: studioName,
    description: pages['/'].description,
    telephone: '+' + studioContacts[0].phone,
    url: absolute('/'),
    logo: absolute('/brand/shree-capture-dark.png'),
    email: studioEmail,
    contactPoint: studioContacts.map(({ phone }) => ({
      '@type': 'ContactPoint',
      contactType: 'enquiries',
      telephone: '+' + phone,
    })),
    sameAs: [studioInstagram.url],
    areaServed,
  };
  const graph: object[] = [
    business,
    {
      '@type': 'WebSite',
      '@id': website,
      name: studioName,
      url: absolute('/'),
      publisher: { '@id': organization },
    },
    photo,
  ];
  if (service || path === '/') {
    for (const item of service ? [service] : services) {
      graph.push({
        '@type': 'Service',
        '@id': absolute(item.path) + '#service',
        name: item.label,
        serviceType:
          item.category === 'Wedding'
            ? ['Wedding photography', 'Wedding cinematography']
            : [
                'Portrait photography',
                'Pre-wedding photography',
                'Engagement portraits',
              ],
        url: absolute(item.path),
        description: item.description,
        provider: { '@id': organization },
        areaServed,
      });
    }
  }
  if (path !== '/') {
    const crumbs = [
      ['Home', '/'],
      ...(story
        ? [
            ['Stories', '/stories'],
            [story.title, path],
          ]
        : [[page!.label, path]]),
    ];
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map(([name, href], index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name,
        item: absolute(href),
      })),
    });
  }
  if (story) {
    graph.push({
      '@type': 'Article',
      headline: story.title,
      description,
      mainEntityOfPage: canonical,
      image: { '@id': photo['@id'] },
      author: { '@id': organization },
      publisher: { '@id': organization },
    });
  }
  const property = (key: string, content: string): HeadTag => ({
    tag: 'meta',
    attributes: { property: key, content },
  });
  const verification = [
    ['google-site-verification', import.meta.env.VITE_GOOGLE_SITE_VERIFICATION],
    ['msvalidate.01', import.meta.env.VITE_BING_SITE_VERIFICATION],
  ];
  return [
    title(heading),
    meta('description', description),
    meta('robots', 'index, follow, max-image-preview:large'),
    { tag: 'link', attributes: { rel: 'canonical', href: canonical } },
    property('og:type', story ? 'article' : 'website'),
    property('og:site_name', studioName),
    property('og:title', heading + ' | ' + studioName),
    property('og:description', description),
    property('og:url', canonical),
    property('og:image', photo.contentUrl),
    property('og:image:alt', image.alt),
    ...(photo.width && photo.height
      ? [
          property('og:image:width', String(photo.width.value)),
          property('og:image:height', String(photo.height.value)),
        ]
      : []),
    meta('twitter:card', 'summary_large_image'),
    meta('twitter:title', heading + ' | ' + studioName),
    meta('twitter:description', description),
    meta('twitter:image', photo.contentUrl),
    meta('twitter:image:alt', image.alt),
    ...(path === '/'
      ? verification.flatMap(([key, value]) =>
          value ? [meta(key, value)] : [],
        )
      : []),
    {
      tag: 'script',
      attributes: { type: 'application/ld+json' },
      text: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': graph,
      }).replace(/</g, '\\u003c'),
    },
  ];
}

export function sitemapUrls() {
  return publicRoutes.map(absolute);
}
