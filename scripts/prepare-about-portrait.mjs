import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { basename, extname, resolve } from 'node:path';
import process from 'node:process';
import { URL } from 'node:url';
const requireBackend = createRequire(
  new URL('../../shree-mukundam-capture-backend/package.json', import.meta.url),
);
const sharp = requireBackend('sharp');

const source = process.argv[2];
if (!source)
  throw new Error(
    'Supply the exact path of the owner-provided landscape portrait.',
  );
const project = new URL('../', import.meta.url);
const target = new URL('src/data/about-review-local/', project);
const originals = new URL(
  '../output/about-redesign/portrait-review/originals/',
  project,
);
const bytes = await readFile(resolve(source));
const metadata = await sharp(bytes).metadata();
const rotated = [5, 6, 7, 8].includes(metadata.orientation ?? 1);
const width = rotated ? metadata.height : metadata.width;
const height = rotated ? metadata.width : metadata.height;
if (!width || !height || width <= height || (metadata.pages ?? 1) > 1)
  throw new Error('Use a single-frame landscape image.');
const digest = createHash('sha256').update(bytes).digest('hex');
const suffix = extname(basename(source)).toLowerCase() || '.original';
await mkdir(originals, { recursive: true, mode: 0o700 });
try {
  await writeFile(new URL(digest + suffix, originals), bytes, {
    flag: 'wx',
    mode: 0o600,
  });
} catch (error) {
  if (error?.code !== 'EEXIST') throw error;
}
await mkdir(target, { recursive: true });
const widths = [
  ...new Set([480, 768, 1100, 1440, 1920].map((size) => Math.min(size, width))),
];
const webp = [];
const avif = [];
const hashPrefix = digest.slice(0, 12);
for (const size of widths) {
  const frame = sharp(bytes)
    .autoOrient()
    .resize({ width: size, withoutEnlargement: true })
    .toColourspace('srgb');
  for (const [format, list] of [
    ['webp', webp],
    ['avif', avif],
  ]) {
    const name = `group-${hashPrefix}-${size}.${format}`;
    const image =
      format === 'webp'
        ? frame.clone().webp({ quality: 84 })
        : frame.clone().avif({ quality: 56, effort: 5 });
    await writeFile(new URL(name, target), await image.toBuffer());
    list.push({ src: '/src/data/about-review-local/' + name, width: size });
  }
}
await writeFile(
  new URL('hero.json', target),
  JSON.stringify(
    {
      src: webp.find((variant) => variant.width >= 768)?.src ?? webp.at(-1).src,
      alt: 'Creative reference showing three people in a warm heritage courtyard',
      width,
      height,
      variants: webp,
      avif,
    },
    null,
    2,
  ) + '\n',
);
