// Original widths for the bundled portfolio photos that have WebP derivatives.
const originalWidths: Record<string, number> = {
  'cover-portrait': 896,
  'cover-travel': 1264,
  'cover-wedding': 1376,
  'hero-bride-father': 1264,
  'portrait-3': 896,
  'portrait-4': 896,
  'portrait-5': 1264,
  'portrait-6': 896,
  'portrait-7': 1264,
  'portrait-8': 896,
  'portrait-9': 1264,
  'story-portrait-hero': 1264,
  'work-portrait-studio': 896,
  'work-travel-kutch': 896,
  'work-travel-spiti': 1200,
  'work-wedding-baraat': 896,
  'work-wedding-haldi': 1200,
};

export function bundledDimensions(src: string) {
  const name = /^\/images\/([a-z0-9-]+)\.jpg$/.exec(src)?.[1];
  const width = name && originalWidths[name];
  if (!width) return;
  const height = { 896: 1200, 1200: 896, 1264: 848, 1376: 768 }[width];
  return { width, height };
}

export function bundledPhotoVariants(src: string) {
  const name = /^\/images\/([a-z0-9-]+)\.jpg$/.exec(src)?.[1];
  const width = name && originalWidths[name];
  if (!width) return undefined;
  const candidates =
    name === 'cover-wedding' ? [360, 480, 720, 840, 1080] : [360, 720, 1080];
  return [
    ...candidates
      .filter((candidate) => candidate < width)
      .map((candidate) => ({
        width: candidate,
        src: `/images/responsive/${name}-${candidate}.webp`,
      })),
    { width, src: `/images/responsive/${name}-${width}.webp` },
  ];
}
