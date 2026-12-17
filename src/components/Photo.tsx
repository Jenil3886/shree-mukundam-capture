import { useEffect, useRef, useState } from 'react';
import { photoPlacements } from '../data/photoPlacements';
import { bundledPhotoVariants } from '../data/photoVariants';
import { useStudio } from './studio/studioContext';
import PhotoEditor from './studio/PhotoEditor';

function PhotoImage({
  photo,
  fallback,
  hero,
  className,
  sizes,
}: {
  photo: {
    src: string;
    alt: string;
    crop: string;
    width?: number;
    height?: number;
    variants?: { src: string; width: number }[];
  };
  fallback: string;
  hero: boolean;
  className: string;
  sizes?: string;
}) {
  const image = useRef<HTMLImageElement>(null);
  const variants = photo.variants?.length
    ? photo.variants
    : bundledPhotoVariants(photo.src);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  );
  const [useFallback, setUseFallback] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const element = image.current;
    if (!element) return;
    let timer: number | undefined;
    const start = () => {
      timer = window.setTimeout(
        () => setStatus((current) => (current === 'ready' ? current : 'error')),
        8000,
      );
    };
    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              if (entries.some((entry) => entry.isIntersecting)) {
                start();
                observer?.disconnect();
              }
            },
            { rootMargin: '200px' },
          )
        : undefined;
    if (observer) observer.observe(element);
    else start();
    return () => {
      window.clearTimeout(timer);
      observer?.disconnect();
    };
  }, [attempt, useFallback]);
  function failed() {
    if (!useFallback && (photo.src !== fallback || variants?.length)) {
      setUseFallback(true);
      setStatus('loading');
    } else setStatus('error');
  }
  return (
    <>
      <img
        ref={image}
        key={`${attempt}-${useFallback}`}
        src={useFallback ? fallback : photo.src}
        alt={photo.alt}
        width={photo.width ?? 1500}
        height={photo.height ?? 1000}
        srcSet={
          useFallback
            ? undefined
            : variants
                ?.map((variant) => `${variant.src} ${variant.width}w`)
                .join(', ')
        }
        sizes={variants && !useFallback ? sizes : undefined}
        loading={hero ? 'eager' : 'lazy'}
        fetchPriority={hero ? 'high' : 'auto'}
        decoding="async"
        onLoad={() => setStatus('ready')}
        onError={failed}
        style={{ objectPosition: photo.crop }}
        className={`portfolio-image h-full w-full object-cover ${status === 'ready' || (hero && status === 'loading') ? 'opacity-100' : 'opacity-0'} ${className}`}
      />
      {status === 'loading' && (
        <div
          className={hero ? 'hero-photo-loading' : 'photo-placeholder'}
          role="status"
        >
          {hero ? (
            <>
              <span className="hero-loading-dot" aria-hidden="true" />
              <span>Loading photograph</span>
            </>
          ) : (
            <>
              <img
                src="/brand/emblem.webp"
                width="48"
                height="40"
                alt=""
                className="loading-emblem"
              />
              <span className="sr-only">Loading photograph</span>
            </>
          )}
        </div>
      )}
      {status === 'error' && (
        <div
          className={
            hero
              ? 'hero-photo-loading'
              : 'photo-placeholder gap-3 px-4 text-center text-xs text-on-muted'
          }
        >
          <span>Photograph unavailable</span>
          <button
            type="button"
            className="underline decoration-gold underline-offset-4"
            onClick={() => {
              setStatus('loading');
              setAttempt((value) => value + 1);
            }}
          >
            Retry photograph
          </button>
        </div>
      )}
    </>
  );
}

export default function Photo({
  id,
  className = '',
  editor = true,
  sizes,
  priority = false,
}: {
  id: string;
  className?: string;
  editor?: boolean;
  priority?: boolean;
  sizes?: string;
}) {
  const { photos, editing, editingRequested, sessionKey } = useStudio();
  const [openFor, setOpenFor] = useState('');
  const placement = photoPlacements[id];
  const saved = photos[id];
  const photo = saved ?? placement;

  return (
    <div
      data-custom-crop={saved && saved.revision > 0 ? 'true' : undefined}
      className="photo-frame relative h-full w-full overflow-hidden bg-surface-image"
    >
      <PhotoImage
        key={photo.src}
        photo={photo}
        fallback={placement.src}
        hero={priority}
        className={className}
        sizes={sizes ?? placement.sizes}
      />
      {editing && editor && saved && (
        <button
          type="button"
          onClick={() => setOpenFor(sessionKey)}
          className="absolute bottom-2 right-2 z-10 rounded-sm bg-espresso px-3 py-2 text-xs font-medium text-ivory hover:bg-espresso-hover"
        >
          Replace photo
        </button>
      )}
      {openFor &&
        openFor === sessionKey &&
        editingRequested &&
        editor &&
        saved && (
          <PhotoEditor
            placement={placement}
            current={saved}
            active={editing}
            onClose={() => setOpenFor('')}
          />
        )}
    </div>
  );
}
