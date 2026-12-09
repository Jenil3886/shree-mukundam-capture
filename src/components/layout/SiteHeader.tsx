import { Link, useLocation } from 'react-router-dom';

const logo = (
  <svg
    width="46"
    height="36"
    viewBox="0 0 92 72"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className="h-7 w-9 shrink-0 text-espresso md:h-9 md:w-[46px]"
  >
    <rect x="26" y="6" width="16" height="5" rx="2.5" fill="currentColor" />
    <rect x="28" y="9" width="12" height="1.5" className="fill-gold" />
    <path
      d="M14 22C14 16.4772 18.4772 12 24 12H54C58.4183 12 62 15.5817 62 20V21C62 22.6569 63.3431 24 65 24H72C76.4183 24 80 27.5817 80 32V52C80 57.5228 75.5228 62 70 62H14V22Z"
      stroke="currentColor"
      strokeWidth="4.2"
      strokeLinejoin="round"
    />
    <path
      d="M35 32C35 28.5 38 26 42 26C45 26 47.5 27.5 48.2 29.5M35 32C35 36.5 46 37 46 42.5C46 46.5 42.5 49 38 49C34.5 49 32 47 31.5 44.5M47 49V31L54 43L61 31V49"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M47 34C50 25 56 17 63 14C60 22 55 29 48 35"
      className="stroke-gold"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle cx="59" cy="18" r="2.2" fill="currentColor" />
    <path
      d="M31 53C38 51 48 45 55 37"
      className="stroke-gold"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

export default function SiteHeader() {
  const location = useLocation();
  return (
    <header className="border-b border-outline bg-ivory">
      <div className="page-shell flex items-center justify-between gap-3 py-3 md:py-4">
        <Link
          to="/"
          aria-label="Shree Mukundam Capture home"
          className="flex shrink-0 items-center gap-2 md:gap-3"
        >
          {logo}
          <span className="font-display text-base md:hidden">SM Capture</span>
          <span className="hidden leading-none md:block">
            <span className="block font-display text-lg tracking-wide md:text-xl">
              SHREE MUKUNDAM
            </span>
            <span className="mt-1 block text-[10px] uppercase tracking-[.2em] text-gold-ink md:text-xs">
              Capture
            </span>
          </span>
        </Link>
        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-1 text-[11px] text-on-muted min-[360px]:gap-2 sm:gap-4 sm:text-xs md:gap-8 md:text-sm"
        >
          <Link
            className={`px-1 py-2 ${location.pathname === '/work' ? 'border-b border-gold text-espresso' : 'hover:text-espresso'}`}
            to="/work"
          >
            Our Work
          </Link>
          <Link className="px-1 py-2 hover:text-espresso" to="/#about">
            About
          </Link>
          <Link
            className={`rounded-sm bg-espresso px-3 py-2 text-ivory hover:bg-espresso-hover md:px-6 md:py-2.5`}
            to="/enquiry"
          >
            Enquire
          </Link>
        </nav>
      </div>
    </header>
  );
}
