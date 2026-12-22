import { useEffect, useRef, useState } from 'react';
import {
  AnnotationMode,
  getDocument,
  GlobalWorkerOptions,
  type PDFDocumentProxy,
  type PDFPageProxy,
} from 'pdfjs-dist/legacy/build/pdf.mjs';
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import { PackageIcon } from './PackageIcon';

GlobalWorkerOptions.workerSrc = workerUrl;

const minZoom = 0.25;
const maxZoom = 3;

export default function QuotationPreview({
  pdf,
  onFailure,
}: {
  pdf: string;
  onFailure: () => void;
}) {
  const [document, setDocument] = useState<PDFDocumentProxy>();
  const [pageNumber, setPageNumber] = useState(1);
  const [page, setPage] = useState<PDFPageProxy>();
  const [zoom, setZoom] = useState<number | null>(null);
  const [width, setWidth] = useState(0);
  const [painted, setPainted] = useState('');
  const [readingText, setReadingText] = useState('');
  const stage = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const fail = useRef(onFailure);
  useEffect(() => {
    fail.current = onFailure;
  }, [onFailure]);

  useEffect(() => {
    const stop = new AbortController();
    let task: ReturnType<typeof getDocument> | undefined;
    const timeout = window.setTimeout(() => stop.abort(), 30_000);
    let open = true;
    async function load() {
      try {
        const response = await fetch(pdf, {
          credentials: 'omit',
          cache: 'no-store',
          referrerPolicy: 'no-referrer',
          signal: stop.signal,
        });
        if (!response.ok) throw new Error('Quotation unavailable');
        const data = new Uint8Array(await response.arrayBuffer());
        if (!open || stop.signal.aborted) return;
        task = getDocument({ data, useWasm: false, enableXfa: false });
        const doc = await task.promise;
        if (open) setDocument(doc);
      } catch {
        if (open) fail.current();
      } finally {
        window.clearTimeout(timeout);
      }
    }
    stop.signal.addEventListener(
      'abort',
      () => {
        if (open) fail.current();
      },
      { once: true },
    );
    void load();
    return () => {
      open = false;
      window.clearTimeout(timeout);
      stop.abort();
      void task?.destroy().catch(() => {});
    };
  }, [pdf]);

  useEffect(() => {
    const area = stage.current;
    if (!area) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.floor(entry.contentRect.width)),
    );
    observer.observe(area);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!document) return;
    let current = true;
    void document
      .getPage(pageNumber)
      .then((result) => {
        if (!current) return;
        setPage(result);
        void result
          .getTextContent()
          .then(({ items }) => {
            if (current) {
              setReadingText(
                items
                  .map((item) =>
                    'str' in item ? item.str + (item.hasEOL ? '\n' : ' ') : '',
                  )
                  .join(''),
              );
            }
          })
          .catch(() => {});
      })
      .catch(() => {
        if (current) fail.current();
      });
    return () => {
      current = false;
    };
  }, [document, pageNumber]);

  const naturalWidth = page?.getViewport({ scale: 1 }).width ?? 0;
  const scale =
    zoom ??
    (naturalWidth && width ? Math.min(width / naturalWidth, maxZoom) : 0);
  const paintKey = [pageNumber, scale].join(':');
  useEffect(() => {
    const mount = surface.current;
    if (!page || page.pageNumber !== pageNumber || !scale || !mount) return;
    let current = true;
    const viewport = page.getViewport({ scale });
    const pixelRatio = Math.min(
      window.devicePixelRatio || 1,
      2,
      Math.sqrt(10_000_000 / (viewport.width * viewport.height)),
    );
    const canvas = window.document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.width = Math.ceil(viewport.width * pixelRatio);
    canvas.height = Math.ceil(viewport.height * pixelRatio);
    canvas.style.width = viewport.width + 'px';
    canvas.style.height = viewport.height + 'px';
    const task = page.render({
      canvas,
      viewport,
      annotationMode: AnnotationMode.DISABLE,
      transform: [pixelRatio, 0, 0, pixelRatio, 0, 0],
    });
    void task.promise
      .then(() => {
        if (!current) return;
        mount.replaceChildren(canvas);
        setPainted(paintKey);
      })
      .catch(() => {
        if (current) fail.current();
      });
    return () => {
      current = false;
      task.cancel();
    };
  }, [page, pageNumber, paintKey, scale]);

  const loading = !document || painted !== paintKey;
  function turnPage(number: number) {
    setPageNumber(number);
    setReadingText('');
    stage.current?.scrollTo({ top: 0, left: 0 });
  }

  return (
    <>
      <div
        className="quotation-controls"
        role="group"
        aria-label="Quotation controls"
      >
        <div>
          <button
            className="package-button"
            type="button"
            aria-label="Previous page"
            disabled={pageNumber <= 1}
            onClick={() => turnPage(pageNumber - 1)}
          >
            <PackageIcon name="previous" />
          </button>
          <span aria-live="polite" className="quotation-page-count">
            Page {pageNumber} of {document?.numPages ?? '…'}
          </span>
          <button
            className="package-button"
            type="button"
            aria-label="Next page"
            disabled={!document || pageNumber >= document.numPages}
            onClick={() => turnPage(pageNumber + 1)}
          >
            <PackageIcon name="next" />
          </button>
        </div>
        <div>
          <button
            className="package-button"
            type="button"
            aria-label="Zoom out"
            disabled={!scale || scale <= minZoom}
            onClick={() => setZoom(Math.max(minZoom, scale - 0.15))}
          >
            <PackageIcon name="minus" />
          </button>
          <span className="quotation-zoom" aria-live="polite">
            {scale ? Math.round(scale * 100) + '%' : '—'}
          </span>
          <button
            className="package-button"
            type="button"
            aria-label="Zoom in"
            disabled={!scale || scale >= maxZoom}
            onClick={() => setZoom(Math.min(maxZoom, scale + 0.15))}
          >
            <PackageIcon name="plus" />
          </button>
          <button
            className="package-button quotation-fit"
            type="button"
            aria-label="Fit to width"
            aria-pressed={zoom === null}
            disabled={!scale}
            onClick={() => {
              setZoom(null);
              stage.current?.scrollTo({ left: 0 });
            }}
          >
            <PackageIcon name="fit" />
            <span>Fit width</span>
          </button>
        </div>
      </div>
      <div
        className="quotation-preview-stage"
        ref={stage}
        tabIndex={0}
        role="region"
        aria-label="Quotation page"
      >
        {loading && (
          <p className="quotation-preview-status" role="status">
            {document ? 'Rendering page…' : 'Loading quotation…'}
          </p>
        )}
        <div
          className="quotation-page-surface"
          style={loading ? { visibility: 'hidden' } : undefined}
          ref={surface}
        />
        {readingText && !loading && <p className="sr-only">{readingText}</p>}
      </div>
    </>
  );
}
