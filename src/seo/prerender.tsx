import { stories } from '../data/portfolio';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from '../App';
import { pageFor } from '../routes';
import { headTags } from './metadata';

export {
  privateLogin,
  publicRoutes,
  sharedPackages,
  sitemapUrls,
} from './metadata';

function escapeHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[character]!,
  );
}

export async function render(path: string) {
  const page = pageFor(path);
  await page?.preload();
  const head = headTags(path)
    .map(({ tag, attributes, text }) => {
      const attrs = Object.entries(attributes ?? {})
        .map(([name, value]) => ` ${name}="${escapeHtml(value)}"`)
        .join('');
      const opening = `<${tag} data-site-seo${attrs}>`;
      return text
        ? opening + (tag === 'script' ? text : escapeHtml(text)) + `</${tag}>`
        : opening;
    })
    .join('\n    ');
  return {
    head,
    entry: page?.entry,
    body: renderToString(
      <StaticRouter location={path}>
        <App />
      </StaticRouter>,
    ),
  };
}

// Only images in the static public gallery. Never enumerate storage or API data.
export function sitemapImages(url: string) {
  const story = stories.find(
    (item) => '/story/' + item.slug === new URL(url).pathname,
  );
  return [
    ...new Set(story?.gallery.map((photo) => new URL(photo.src, url).href)),
  ];
}
