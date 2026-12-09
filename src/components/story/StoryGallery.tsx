import { galleryPhotoId } from '../../data/photoPlacements';
import Photo from '../Photo';
import type { Story } from '../../data/portfolio';

export default function StoryGallery({ story }: { story: Story }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 md:gap-x-8 md:gap-y-10">
      {story.gallery.map((photo) => (
        <figure
          key={photo.id}
          className={photo.fullWidth ? 'md:col-span-2' : undefined}
        >
          <div
            className={`overflow-hidden rounded-sm bg-surface-image ${photo.portrait ? 'aspect-[3/4]' : 'aspect-[3/2]'} ${photo.compactDesktop ? 'md:aspect-[4/3]' : ''}`}
          >
            <Photo id={galleryPhotoId(story.slug, photo.id)} />
          </div>
          {photo.caption && (
            <figcaption className="mt-2 text-xs text-on-muted">
              {photo.caption}
            </figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}
