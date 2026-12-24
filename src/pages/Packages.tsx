import {
  Component,
  Suspense,
  lazy,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  apiUrl,
  ApiError,
  readWithRetry,
  requestJson,
} from '../components/studio/request';
import {
  createPackageEnquiryMessage,
  createWhatsAppUrl,
} from '../components/enquiry/whatsapp';
import { studioContacts } from '../data/contacts';
import { PackageIcon } from './PackageIcon';
import './packages.css';

const QuotationPreview = lazy(() => import('./QuotationPreview'));

type DeliverableSummary = { name: string; quantity: number; unit: string };
type CoverageSummary = { name: string; coverage: string[] };
type PackageSummary = {
  name: string;
  description: string;
  duration: string;
  coverageDays: number;
  price?: number;
  coverage: CoverageSummary[];
  deliverables: DeliverableSummary[];
  coverAlt?: string;
  token: string;
  whatsapp?: string;
};
type PackageDetails = Omit<PackageSummary, 'coverage' | 'deliverables'> & {
  quotationUrl?: string;
  coverage: (CoverageSummary & {
    team: { label: string; quantity: number }[];
  })[];
  deliverables: (DeliverableSummary & {
    description: string;
    method: string;
    deadline?: string;
    details: string[];
    coverage: string[];
  })[];
  payments: {
    name: string;
    due: string;
    percent?: number;
    amountPaise?: number;
  }[];
  paymentNote: string;
  exclusions: string;
  deliveryNote?: string;
  terms: { title: string; text: string }[];
};
type Category = { id: string; name: string; packages: PackageSummary[] };
type Catalogue = { categories: Category[]; more: boolean };
type SharedPackage = { category: string; package: PackageDetails };
type Results =
  | { catalogue: Catalogue; shared?: never }
  | { shared: SharedPackage; catalogue?: never };

// Static HTML cannot read a browser search string or share token.
const subscribeToHydration = () => () => {};
const browserSnapshot = () => true;
const staticSnapshot = () => false;

const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const wholeRupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});
const fractionalRupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
});
const money = (paise: number) =>
  (paise % 100 ? fractionalRupees : wholeRupees).format(paise / 100);
const assetUrl = (item: PackageSummary, asset: 'cover' | 'pdf') =>
  apiUrl('/packages/shared/' + item.token + '/' + asset);
const sharePath = (item: PackageSummary) => '/packages/shared/#' + item.token;
const packageDuration = (item: PackageSummary) =>
  item.duration ||
  (item.coverageDays === 1 ? '1 day' : item.coverageDays + ' days');
const quantity = (item: DeliverableSummary) =>
  [item.quantity, item.unit].filter(Boolean).join(' ');

function Cover({
  item,
  prominent = false,
}: {
  item: PackageSummary;
  prominent?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  return !failed && item.coverAlt !== undefined ? (
    <img
      className="public-package-cover"
      loading={prominent ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={prominent ? 'high' : undefined}
      src={assetUrl(item, 'cover')}
      alt={item.coverAlt}
      onError={() => setFailed(true)}
    />
  ) : null;
}

function PackageCard({
  item,
  category,
}: {
  item: PackageSummary;
  category: string;
}) {
  const scope = [
    ...new Set(item.coverage.flatMap((event) => event.coverage)),
  ].join(' · ');
  return (
    <article className="package-card">
      <Cover item={item} />
      <div className="package-card-body">
        {category.toLowerCase() !== item.name.toLowerCase() && (
          <p className="editorial-overline">{category}</p>
        )}
        <h2>{item.name}</h2>
        <p className="package-card-scope">
          <PackageIcon name="calendar" />
          {packageDuration(item)}
          {scope && ' · ' + scope}
        </p>
        {item.deliverables.length > 0 && (
          <p className="package-card-inclusions">
            {item.deliverables
              .slice(0, 3)
              .map(({ name }) => name)
              .join(' · ')}
            {item.deliverables.length > 3 &&
              ' · +' + (item.deliverables.length - 3) + ' more'}
          </p>
        )}
        <div className="package-card-footer">
          {item.price !== undefined && (
            <p className="package-price">{money(item.price)}</p>
          )}
          <Link
            className="package-button"
            to={sharePath(item)}
            aria-label={'View package: ' + item.name}
          >
            View package <PackageIcon name="arrow" />
          </Link>
        </div>
      </div>
    </article>
  );
}

function CatalogueHeader() {
  return (
    <header className="package-catalogue-header">
      <h1 className="editorial-title">Photography packages</h1>
      <div>
        <p>
          For a wedding in Surat, compare the hours and team for each function, then check which photographs, films and delivery dates are included. Share your dates and venues for a tailored quote.
        </p>
        <Link to="/enquiry" className="package-button">
          Request a custom quotation <PackageIcon name="arrow" />
        </Link>
      </div>
    </header>
  );
}

function PackageCatalogue({
  catalogue,
  category,
  page,
}: {
  catalogue: Catalogue;
  category: string;
  page: number;
}) {
  const { categories, more } = catalogue;
  const pageHref = (next: number) =>
    '/packages?' +
    new URLSearchParams({ ...(category && { category }), page: String(next) });
  return (
    <>
      {(category || categories.length > 1) && (
        <nav aria-label="Package categories" className="package-categories">
          <Link to="/packages" aria-current={!category ? 'page' : undefined}>
            All packages
          </Link>
          {categories.map((group) => (
            <Link
              key={group.id}
              to={'/packages?' + new URLSearchParams({ category: group.id })}
              aria-current={category === group.id ? 'page' : undefined}
            >
              {group.name}
            </Link>
          ))}
        </nav>
      )}
      {categories.length ? (
        <>
          <div className="public-package-grid">
            {categories.flatMap((group) =>
              group.packages.map((item) => (
                <PackageCard
                  key={item.token}
                  item={item}
                  category={group.name}
                />
              )),
            )}
          </div>
          {categories.length === 1 && categories[0] && (
            <div className="package-category-download">
              <a
                className="package-button"
                href={apiUrl(
                  '/packages/category/' + categories[0].id + '/pdf?download=1',
                )}
                target="_blank"
                rel="noreferrer"
              >
                <PackageIcon name="download" /> Download category PDF
              </a>
            </div>
          )}
        </>
      ) : (
        <p className="package-state" role="status">
          There are no packages on this page. You can request a custom quotation
          for your event.
        </p>
      )}
      {(page > 1 || more) && (
        <nav className="package-pagination" aria-label="Package pages">
          {page > 1 && (
            <Link className="package-button" to={pageHref(page - 1)}>
              <PackageIcon name="back" /> Previous packages
            </Link>
          )}
          {more && (
            <Link className="package-button" to={pageHref(page + 1)}>
              More packages <PackageIcon name="arrow" />
            </Link>
          )}
        </nav>
      )}
    </>
  );
}

function SharedPackagePage({ category, package: item }: SharedPackage) {
  const [showQuotation, setShowQuotation] = useState(false);
  const pdf = assetUrl(item, 'pdf');
  const whatsapp =
    item.quotationUrl &&
    createWhatsAppUrl(
      item.whatsapp || studioContacts[0].phone,
      createPackageEnquiryMessage(
        item.name,
        item.quotationUrl,
        item.price === undefined ? undefined : money(item.price),
      ),
    );
  const showIntro = item.description.length <= 280;
  const hasNotes =
    (!showIntro && item.description) ||
    item.deliveryNote ||
    item.exclusions ||
    item.terms.length > 0;
  return (
    <>
      <header
        className={
          'shared-package-hero' +
          (item.coverAlt === undefined ? '' : ' shared-package-with-cover')
        }
      >
        <div className="shared-package-intro">
          <p className="editorial-overline">
            {category.toLowerCase() === item.name.toLowerCase()
              ? 'Photography quotation'
              : category}
          </p>
          <h1 className="editorial-title">{item.name}</h1>
          {showIntro && item.description && (
            <p className="shared-package-description">{item.description}</p>
          )}
          <p className="shared-duration">
            <PackageIcon name="calendar" />
            <span>
              <strong>Coverage</strong> {packageDuration(item)}
            </span>
          </p>
        </div>
        <Cover item={item} prominent />
        <div className="shared-package-offer">
          {item.price !== undefined && (
            <div>
              <p className="editorial-overline">Package price</p>
              <p className="package-price">{money(item.price)}</p>
              <p className="package-disclosure">
                Final pricing depends on your event details and availability.
              </p>
            </div>
          )}
          <div
            className="package-actions"
            role="group"
            aria-label="Quotation actions"
          >
            {whatsapp && (
              <a
                className="package-button package-button-primary"
                href={whatsapp}
                target="_blank"
                rel="noreferrer"
              >
                <PackageIcon name="message" />
                Discuss on WhatsApp
              </a>
            )}
            <button
              className="package-button"
              type="button"
              aria-haspopup="dialog"
              onClick={() => setShowQuotation(true)}
            >
              <PackageIcon name="document" />
              View Quote
            </button>
            <a
              className="package-button"
              href={pdf + '?download=1'}
              target="_blank"
              rel="noreferrer"
            >
              <PackageIcon name="download" />
              Download PDF
            </a>
          </div>
        </div>
      </header>
      <div className="shared-package-scope">
        {item.coverage.length > 0 && (
          <section aria-labelledby="package-team">
            <h2 id="package-team">
              <PackageIcon name="team" />
              Coverage &amp; team
            </h2>
            <div className="package-event-list">
              {item.coverage.map((event, index) => (
                <section
                  className="package-event"
                  key={index}
                  aria-label={event.name || 'Event coverage'}
                >
                  {event.name &&
                    (item.coverage.length > 1 ||
                      event.name.toLowerCase() !== item.name.toLowerCase()) && (
                      <h3>{event.name}</h3>
                    )}
                  {event.coverage.length > 0 && (
                    <p>{event.coverage.join(' · ')}</p>
                  )}
                  {event.team.length > 0 && (
                    <ul className="package-team-list">
                      {event.team.map(({ label, quantity }, i) => (
                        <li key={i}>
                          {quantity} × {label}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>
          </section>
        )}
        {item.deliverables.length > 0 && (
          <section aria-labelledby="package-deliverables">
            <h2 id="package-deliverables">
              <PackageIcon name="camera" />
              What you’ll receive
            </h2>
            <ul className="package-deliverables">
              {item.deliverables.map((output, index) => {
                const specifications = [
                  ...new Set(
                    [...output.details, output.method].filter(Boolean),
                  ),
                ];
                return (
                  <li key={index}>
                    <div>
                      <h3>{output.name}</h3>
                      {output.description && <p>{output.description}</p>}
                      {specifications.length > 0 && (
                        <p>{specifications.join(' · ')}</p>
                      )}
                      {output.coverage.length > 0 && (
                        <p>{output.coverage.join(' · ')}</p>
                      )}
                      {output.deadline && (
                        <p className="package-delivery-time">
                          <PackageIcon name="calendar" />
                          {output.deadline}
                        </p>
                      )}
                    </div>
                    <span className="package-deliverable-quantity">
                      {quantity(output)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
      {(item.payments.length > 0 || item.paymentNote || hasNotes) && (
        <div className="shared-package-terms">
          {(item.payments.length > 0 || item.paymentNote) && (
            <section aria-labelledby="package-payment">
              <h2 id="package-payment">Booking &amp; payment</h2>
              {item.payments.length > 0 && (
                <ol className="package-payments">
                  {item.payments.map(
                    ({ name, due, percent, amountPaise }, index) => (
                      <li key={index}>
                        <div>
                          <strong>{name || due}</strong>
                          {name &&
                            due &&
                            name.toLowerCase() !==
                              due.toLowerCase().replace(/^(on|at) /, '') && (
                              <p>{due}</p>
                            )}
                        </div>
                        {percent !== undefined ? (
                          <span>{percent}%</span>
                        ) : amountPaise !== undefined ? (
                          <span>{money(amountPaise)}</span>
                        ) : null}
                      </li>
                    ),
                  )}
                </ol>
              )}
              {item.paymentNote && (
                <p className="package-prose">{item.paymentNote}</p>
              )}
            </section>
          )}
          {hasNotes && (
            <section aria-labelledby="package-notes">
              <h2 id="package-notes">Important details</h2>
              {!showIntro && (
                <p className="package-prose">{item.description}</p>
              )}
              {item.deliveryNote && (
                <p className="package-prose">{item.deliveryNote}</p>
              )}
              {item.exclusions && (
                <div>
                  <h3>Exclusions</h3>
                  <p className="package-prose">{item.exclusions}</p>
                </div>
              )}
              {item.terms.map(({ title, text }, index) => (
                <div key={index}>
                  {title && <h3>{title}</h3>}
                  <p className="package-prose">{text}</p>
                </div>
              ))}
            </section>
          )}
        </div>
      )}
      {showQuotation && (
        <QuotationDialog
          name={item.name}
          pdf={pdf}
          onClose={() => setShowQuotation(false)}
        />
      )}
    </>
  );
}

class QuotationErrorBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function QuotationDialog({
  name,
  pdf,
  onClose,
}: {
  name: string;
  pdf: string;
  onClose: () => void;
}) {
  const [failed, setFailed] = useState(false);
  const onFailure = () => setFailed(true);
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const node = dialog.current;
    const opener = document.activeElement;
    node?.showModal();
    return () => {
      node?.close();
      if (opener instanceof HTMLElement && opener.isConnected)
        opener.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-labelledby="quotation-preview-title"
      className="quotation-preview-dialog"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="quotation-preview-header">
        <div>
          <p className="editorial-overline">Photography quotation</p>
          <h2 id="quotation-preview-title">{name}</h2>
        </div>
        <div>
          <a
            className="package-button"
            aria-label="Download PDF"
            href={pdf + '?download=1'}
            target="_blank"
            rel="noreferrer"
          >
            <PackageIcon name="download" />
            <span>Download PDF</span>
          </a>
          <button
            className="package-button"
            type="button"
            aria-label="Close quotation"
            onClick={onClose}
          >
            <PackageIcon name="close" />
          </button>
        </div>
      </div>
      {failed ? (
        <p className="quotation-preview-status" role="alert">
          Preview is unavailable. Download the PDF to view the quotation.
        </p>
      ) : (
        <QuotationErrorBoundary onError={onFailure}>
          <Suspense
            fallback={
              <p className="quotation-preview-status" role="status">
                Loading quotation…
              </p>
            }
          >
            <QuotationPreview pdf={pdf} onFailure={onFailure} />
          </Suspense>
        </QuotationErrorBoundary>
      )}
    </dialog>
  );
}

export default function Packages({ shared = false }: { shared?: boolean }) {
  const hydrated = useSyncExternalStore(
    subscribeToHydration,
    browserSnapshot,
    staticSnapshot,
  );
  const { hash } = useLocation();
  const [params] = useSearchParams();
  const token = shared ? hash.slice(1) : '';
  const category = params.get('category') ?? '';
  const page = Math.min(
    10000,
    Math.max(1, Math.floor(Number(params.get('page')) || 1)),
  );
  const [attempt, retry] = useState(0);
  const path = !hydrated
    ? ''
    : shared
      ? uuid.test(token)
        ? '/packages/shared/' + token
        : ''
      : '/packages?' +
        new URLSearchParams({
          page: String(page),
          ...(category && { category }),
        });
  const key = path + ':' + attempt;
  const [result, setResult] = useState<{
    key: string;
    data?: Results;
    error?: 'unavailable' | 'connection';
  }>();
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    const options = { signal: controller.signal };
    const read = async (): Promise<Results> =>
      shared
        ? {
            shared: await requestJson<SharedPackage>(path, options, {
              anonymous: true,
            }),
          }
        : {
            catalogue: await requestJson<Catalogue>(path, options, {
              anonymous: true,
            }),
          };
    void readWithRetry(read, controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setResult({ key, data });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        const unavailable =
          error instanceof ApiError &&
          [400, 404, 410, 422].includes(error.status);
        setResult({ key, error: unavailable ? 'unavailable' : 'connection' });
      },
    );
    return () => controller.abort();
  }, [key, path, shared]);
  const view = result?.key === key ? result : undefined;
  const unavailable = hydrated && (!path || view?.error === 'unavailable');
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className={
        'packages-page page-shell flex-1 ' +
        (shared ? 'shared-package-page' : 'package-catalogue-page')
      }
    >
      {!shared && <CatalogueHeader />}
      {shared && !view?.data && (
        <h1 className="editorial-title package-state-title">
          Photography quotation
        </h1>
      )}
      {unavailable ? (
        <section className="package-state" role="status">
          <p>
            {shared
              ? 'This link is unavailable. It may have expired or been withdrawn.'
              : 'This package category is unavailable.'}
          </p>
          <Link
            className="package-button"
            to={shared ? '/enquiry' : '/packages'}
          >
            {shared ? 'Contact the studio' : 'View all packages'}
          </Link>
        </section>
      ) : view?.error ? (
        <section className="package-state" role="alert">
          <p>
            The packages service is temporarily unavailable. Please try again.
          </p>
          <button
            type="button"
            className="package-button"
            onClick={() => retry((current) => current + 1)}
          >
            Try again
          </button>
        </section>
      ) : !view?.data ? (
        <p className="package-state package-loading" role="status">
          {shared ? 'Loading quotation…' : 'Loading packages…'}
        </p>
      ) : view.data.shared ? (
        <SharedPackagePage key={token} {...view.data.shared} />
      ) : (
        <PackageCatalogue
          catalogue={view.data.catalogue}
          category={category}
          page={page}
        />
      )}
    </main>
  );
}
