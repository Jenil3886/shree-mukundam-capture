import { useLayoutEffect, useRef, useState } from 'react';
import { photoPlacements } from '../../data/photoPlacements';
import { bundledPhotoVariants } from '../../data/photoVariants';
import { useStudio } from '../studio/studioContext';

export type ViewerPhoto = { id: string; title: string };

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
  const touch = useRef<number | null>(null);
  const [index, setIndex] = useState(start);
  const [failedSource, setFailedSource] = useState<string>();
  const { photos } = useStudio();
  const item = items[index];
  const placement = photoPlacements[item.id];
  const photo = photos[item.id] ?? placement;
  const fallback = failedSource === photo.src;
  const src = fallback ? placement.src : photo.src;
  const variants = fallback
    ? undefined
    : 'variants' in photo && photo.variants?.length
      ? photo.variants
      : bundledPhotoVariants(src);
  const move = (offset: number) =>
    setIndex((position) => (position + offset + items.length) % items.length);

  useLayoutEffect(() => {
    const element = dialog.current;
    const trigger = document.activeElement;
    element?.showModal();
    return () => {
      element?.close();
      if (trigger instanceof HTMLElement && trigger.isConnected)
        trigger.focus();
    };
  }, []);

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
          {index + 1} / {items.length} <span>{item.title}</span>
        </p>
        <button type="button" onClick={onClose} autoFocus>
          Close <span aria-hidden="true">×</span>
        </button>
      </div>
      <figure
        className="viewer-image"
        onTouchStart={(event) => {
          touch.current = event.touches[0].clientX;
        }}
        onTouchCancel={() => {
          touch.current = null;
        }}
        onTouchEnd={(event) => {
          if (touch.current === null) return;
          const distance = event.changedTouches[0].clientX - touch.current;
          touch.current = null;
          if (Math.abs(distance) > 48) move(distance > 0 ? -1 : 1);
        }}
      >
        <img
          key={src}
          src={src}
          srcSet={variants
            ?.map((variant) => `${variant.src} ${variant.width}w`)
            .join(', ')}
          sizes={variants && '100vw'}
          alt={photo.alt || item.title}
          onError={() => setFailedSource(photo.src)}
        />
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
