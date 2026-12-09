import { useState } from 'react';
import { photoPlacements } from '../data/photoPlacements';
import { useStudio } from './studio/studioContext';
import PhotoEditor from './studio/PhotoEditor';

export default function Photo({
  id,
  className = '',
  editor = true,
  sizes,
}: {
  id: string;
  className?: string;
  editor?: boolean;
  sizes?: string;
}) {
  const { photos, editing } = useStudio();
  const [open, setOpen] = useState(false);
  const placement = photoPlacements[id];
  const saved = photos[id];
  const photo = saved ?? placement;

  return (
    <div className="relative h-full w-full">
      <img
        src={photo.src}
        alt={photo.alt}
        width={saved?.width}
        height={saved?.height}
        srcSet={saved?.variants
          ?.map((variant) => `${variant.src} ${variant.width}w`)
          .join(', ')}
        sizes={saved?.variants ? (sizes ?? placement.sizes) : undefined}
        loading={id === 'home:hero' ? 'eager' : 'lazy'}
        style={{ objectPosition: photo.crop }}
        className={`h-full w-full object-cover ${className}`}
      />
      {editing && editor && saved && (
        <>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="absolute bottom-2 right-2 z-10 rounded-sm bg-espresso px-3 py-2 text-xs font-medium text-ivory hover:bg-espresso-hover"
          >
            Replace photo
          </button>
          {open && (
            <PhotoEditor
              placement={placement}
              current={saved}
              onClose={() => setOpen(false)}
            />
          )}
        </>
      )}
    </div>
  );
}
