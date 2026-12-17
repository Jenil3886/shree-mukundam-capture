import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import {
  cropPositions,
  maxPhotoBytes,
  type CropPosition,
  type PhotoPlacement,
  type SavedPhoto,
} from '../../data/photoPlacements';
import { useStudio } from './studioContext';

interface EditorProps {
  placement: PhotoPlacement;
  current: SavedPhoto;
  active: boolean;
  onClose(): void;
}

export default function PhotoEditor({
  placement,
  current,
  active,
  onClose,
}: EditorProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const { savePhoto } = useStudio();
  const [selected, setSelected] = useState<{ file: File; url: string }>();
  const [alt, setAlt] = useState(current.alt);
  const [crop, setCrop] = useState(current.crop);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const previewUrl = selected?.url;
  const preview = previewUrl ?? current.src;

  useLayoutEffect(() => {
    if (!active) return;
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, [active]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function selectPhoto(file?: File) {
    setError('');
    if (!file) {
      setSelected(undefined);
    } else if (file.size > maxPhotoBytes) {
      setSelected(undefined);
      setError('Choose an image that is 8 MB or smaller.');
    } else {
      setSelected({ file, url: URL.createObjectURL(file) });
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!active || !selected || busy) return;
    const data = new FormData();
    data.set('photo', selected.file);
    data.set('alt', alt);
    data.set('crop', crop);
    data.set('revision', String(current.revision));
    setBusy(true);
    setError('');
    try {
      await savePhoto(placement.id, data);
      onClose();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Could not save the photo.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      className="max-h-[90dvh] w-[calc(100%-32px)] max-w-3xl overflow-auto overscroll-contain rounded-sm border border-outline bg-ivory p-5 text-espresso backdrop:bg-espresso/70 md:p-8"
    >
      <h2 id={titleId} className="heading-serif text-3xl">
        Replace photo
      </h2>
      <form onSubmit={save} className="mt-5 flex flex-col gap-4">
        <fieldset disabled={busy} className="flex flex-col gap-4">
          <label className="flex flex-col gap-2 text-sm font-medium">
            New photo
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="field"
              onChange={(event) => selectPhoto(event.target.files?.[0])}
              aria-describedby={`${titleId}-limits`}
            />
          </label>
          <p id={`${titleId}-limits`} className="text-xs text-on-muted">
            JPEG, PNG or WebP, up to 8 MB.
          </p>
          <div className="grid grid-cols-2 items-start gap-4">
            {(
              [
                ['Desktop crop', placement.desktopRatio],
                ['Mobile crop', placement.mobileRatio],
              ] as const
            ).map(([label, ratio]) => (
              <figure key={label}>
                <figcaption className="mb-2 text-sm">{label}</figcaption>
                <img
                  src={preview}
                  alt={alt}
                  className="w-full rounded-sm bg-surface-image object-cover"
                  style={{ aspectRatio: ratio, objectPosition: crop }}
                  onError={() => {
                    if (previewUrl)
                      setError(
                        'This image could not be previewed. Choose another file.',
                      );
                  }}
                />
              </figure>
            ))}
          </div>
          <label className="flex flex-col gap-2 text-sm font-medium">
            Alt text
            <input
              type="text"
              className="field"
              maxLength={500}
              value={alt}
              onChange={(event) => setAlt(event.target.value)}
            />
          </label>
          <label className="flex flex-col gap-2 text-sm font-medium">
            Crop position
            <select
              className="field capitalize"
              value={crop}
              onChange={(event) => setCrop(event.target.value as CropPosition)}
            >
              {cropPositions.map((position) => (
                <option key={position} value={position}>
                  {position}
                </option>
              ))}
            </select>
          </label>
        </fieldset>
        {error && (
          <p role="alert" className="text-sm">
            {error}
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="rounded-sm border border-outline px-5 py-3 text-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!selected || busy}
            className="primary-action disabled:opacity-60"
          >
            {busy ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
