import { useLayoutEffect, useRef, useState, type TouchEvent } from 'react';
import {
  photoAlt,
  photoPlacements,
  type SavedPhoto,
} from '../../data/photoPlacements';
import { bundledPhotoVariants } from '../../data/photoVariants';
import { useStudio } from '../studio/studioContext';

export type ViewerPhoto = { id: string; title: string };

function ViewerImage({
  item,
  photo,
  visible,
  onReady,
  onFailure,
}: {
  item: ViewerPhoto;
  photo?: SavedPhoto;
  visible: boolean;
  onReady(): void;
  onFailure(): void;
}) {
  const placement = photoPlacements[item.id];
  const [fallback, setFallback] = useState(false);
  const source = !fallback && photo && photo.revision > 0 ? photo : placement;
  const variants = fallback
    ? undefined
    : 'variants' in source && source.variants?.length
      ? source.variants
      : bundledPhotoVariants(source.src);

  return (
    <img
      className={visible ? 'viewer-current' : 'viewer-pending'}
      src={source.src}
      srcSet={variants?.map(({ src, width }) => `${src} ${width}w`).join(', ')}
      sizes={variants && '(max-width: 767px) calc(100vw - 24px), 94vw'}
      alt={photoAlt(placement, fallback ? undefined : photo) || item.title}
      aria-hidden={visible ? undefined : true}
      decoding="async"
      onLoad={({ currentTarget }) => {
        const image = currentTarget;
        void image
          .decode()
          .catch(() => {})
          .then(() => {
            if (image.isConnected && image.naturalWidth > 0) onReady();
          });
      }}
      onError={() => {
        if (!fallback && (source.src !== placement.src || variants))
          setFallback(true);
        else onFailure();
      }}
    />
  );
}

export default function PhotoViewer({
  items,
  start,
  onClose,
}: {
  items: ViewerPhoto[];
  start: number;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [selected, setSelected] = useState(start);
  const [visible, setVisible] = useState<number>();
  const [failed, setFailed] = useState<number>();
  const [retry, setRetry] = useState<{ index: number; count: number }>();
  const { photos } = useStudio();
  const item = items[selected];
  const move = (offset: number) => {
    setFailed(undefined);
    setSelected(
      (position) => (position + offset + items.length) % items.length,
    );
  };

  useLayoutEffect(() => {
    const element = dialog.current;
    const trigger = document.activeElement;
    element?.showModal();
    return () => {
      element?.close();
      if (trigger instanceof HTMLElement && trigger.isConnected)
        trigger.focus({ preventScroll: true });
    };
  }, []);

  function swipe(event: TouchEvent) {
    const start = touch.current;
    touch.current = null;
    if (!start || event.touches.length > 0 || items.length < 2) return;
    const end = event.changedTouches[0];
    if (!end) return;
    const x = end.clientX - start.x;
    const y = end.clientY - start.y;
    if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y) * 1.3)
      move(x > 0 ? -1 : 1);
  }

  return (
    <dialog
      ref={dialog}
      className="photo-viewer"
      aria-label="Photograph viewer"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          move(event.key === 'ArrowLeft' ? -1 : 1);
        }
      }}
    >
      <div className="viewer-bar">
        <p aria-live="polite">
          {selected + 1} / {items.length} <span>{item.title}</span>
        </p>
        <button type="button" onClick={onClose} autoFocus>
          Close <span aria-hidden="true">×</span>
        </button>
      </div>
      <figure
        className="viewer-image"
        aria-busy={visible !== selected && failed !== selected}
        onTouchStart={(event) => {
          const point = event.touches[0];
          touch.current =
            event.touches.length === 1
              ? { x: point.clientX, y: point.clientY }
              : null;
        }}
        onTouchCancel={() => {
          touch.current = null;
        }}
        onTouchEnd={swipe}
      >
        {[
          ...new Set(visible === undefined ? [selected] : [visible, selected]),
        ].map((index) => (
          <ViewerImage
            key={`${index}-${retry?.index === index ? retry.count : 0}`}
            item={items[index]}
            photo={photos[items[index].id]}
            visible={index === visible}
            onReady={() => {
              if (index === selected) setVisible(index);
            }}
            onFailure={() => {
              if (index === selected) setFailed(index);
            }}
          />
        ))}
        {failed === selected && (
          <div className="viewer-error" role="status">
            Photograph unavailable
            <button
              type="button"
              onClick={() => {
                setFailed(undefined);
                setRetry((previous) => ({
                  index: selected,
                  count: (previous?.count ?? 0) + 1,
                }));
              }}
            >
              Retry photograph
            </button>
          </div>
        )}
      </figure>
      {items.length > 1 && (
        <div className="viewer-controls">
          <button type="button" onClick={() => move(-1)}>
            ← Previous
          </button>
          <button type="button" onClick={() => move(1)}>
            Next →
          </button>
        </div>
      )}
    </dialog>
  );
}
