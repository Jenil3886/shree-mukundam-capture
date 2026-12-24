import { services } from './data/services';
import { use, type ComponentType } from 'react';
import { matchRoutes } from 'react-router-dom';

function route<Props extends object>(
  entry: string,
  load: () => Promise<{ default: ComponentType<Props> }>,
) {
  let pending: ReturnType<typeof load> | undefined;
  let component: ComponentType<Props> | undefined;

  function preload() {
    pending ??= load().then((module) => {
      component = module.default;
      return module;
    });
    return pending;
  }

  function PendingPage(props: Props) {
    const Component = use(preload()).default;
    return <Component {...props} />;
  }

  function Page(props: Props) {
    // Prerendered routes already have a component. Keep use() in the
    // suspended child so resolving its import cannot change its hook calls.
    const Component = component ?? PendingPage;
    return <Component {...props} />;
  }

  return { entry, Page, preload };
}

const servicePage = route('ServicePage', () => import('./pages/ServicePage'));
const home = route('Home', () => import('./pages/Home'));
const work = route('OurWork', () => import('./pages/OurWork'));
const story = route('PhotoStory', () => import('./pages/PhotoStory'));
const about = route('About', () => import('./pages/About'));
const packages = route('Packages', () => import('./pages/Packages'));
const enquiry = route('Enquiry', () => import('./pages/Enquiry'));
const studioLogin = route('StudioLogin', () => import('./pages/StudioLogin'));
const missing = route('NotFound', () => import('./pages/NotFound'));
const concept = route('ConceptPreview', async () => {
  const [module] = await Promise.all([
    import('./pages/ConceptPreview'),
    import('./pages/concept-previews.css'),
  ]);
  return module;
});

export const publicPageRoutes = [
  { path: '/', page: home, element: <home.Page /> },
  ...services.map((service) => ({
    path: service.path,
    page: servicePage,
    element: <servicePage.Page service={service} />,
  })),
  { path: '/work', page: work, element: <work.Page /> },
  { path: '/stories', page: work, element: <work.Page editorial /> },
  { path: '/story/:slug', page: story, element: <story.Page /> },
  { path: '/about', page: about, element: <about.Page /> },
  { path: '/packages', page: packages, element: <packages.Page /> },
  {
    path: '/packages/shared',
    page: packages,
    element: <packages.Page shared />,
  },
  { path: '/enquiry', page: enquiry, element: <enquiry.Page /> },
  { path: '/studio/login', page: studioLogin, element: <studioLogin.Page /> },
  ...(import.meta.env.DEV
    ? [
        {
          path: '/__concepts/:conceptId',
          page: concept,
          element: <concept.Page />,
        },
      ]
    : []),
  { path: '*', page: missing, element: <missing.Page /> },
];

export function preloadPage(path: string) {
  return pageFor(path)?.preload();
}

export function pageFor(path: string) {
  return matchRoutes(publicPageRoutes, path)?.at(-1)?.route.page;
}
