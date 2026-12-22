const paths = {
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  back: 'M19 12H5m6 6-6-6 6-6',
  calendar:
    'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm2-2v4m10-4v4M3 10h18',
  camera: 'M3 7h4l2-3h6l2 3h4v13H3Zm13 6.5a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  team: 'M15 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM5 20v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2m-1-15a3 3 0 0 1 0 6M6 5a3 3 0 0 0 0 6',
  document: 'M13 3H6v18h12V8Zm0 0v5h5m-9 4h6m-6 4h6',
  download: 'M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4',
  message:
    'M20 11a8 8 0 0 1-8 8 9 9 0 0 1-3.4-.7L4 20l1.7-4.5A8 8 0 1 1 20 11Zm-11 0h6',
  close: 'm6 6 12 12M18 6 6 18',
  previous: 'm15 6-6 6 6 6',
  next: 'm9 6 6 6-6 6',
  minus: 'M5 12h14',
  plus: 'M5 12h14m-7-7v14',
  fit: 'M5 4H3v16h2m14-16h2v16h-2M7 12h10m-7-3-3 3 3 3m4-6 3 3-3 3',
};

export function PackageIcon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeLinejoin="round"
      width="20"
      height="20"
    >
      <path d={paths[name]} />
    </svg>
  );
}
