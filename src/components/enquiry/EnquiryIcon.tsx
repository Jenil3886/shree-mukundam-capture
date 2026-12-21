const paths = {
  phone:
    'M5 3h4l2 5-3 2a15 15 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2C10 20 4 14 3 5a2 2 0 0 1 2-2Z',
  chat: 'M20.5 11.5a8.5 8.5 0 0 1-12.2 7.7L4 20l.9-4.1a8.5 8.5 0 1 1 15.6-4.4ZM9 11.5h.01m3 0h.01m3 0h.01',
  mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
  instagram:
    'M4 9a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Zm11 3a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm2-5h.01',
  check: 'm5 12 4 4L19 6',
  arrow: 'M6 18 18 6M8 6h10v10',
} as const;

export default function EnquiryIcon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
