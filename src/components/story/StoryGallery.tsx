import Photo from '../Photo';
import type { ViewerPhoto } from '../gallery/PhotoViewer';

export type StoryFrame = ViewerPhoto & {
  fullWidth?: boolean;
  portrait?: boolean;
  compactDesktop?: boolean;
  caption?: string;
};

export default function StoryGallery({
  frames,
  onView,
}: {
  frames: StoryFrame[];
  onView: (index: number) => void;
}) {
  return (
    <div className="story-sequence">
      {frames.map((frame, index) => (
        <figure
          key={frame.id}
          className={`sequence-frame ${frame.fullWidth ? 'sequence-wide' : ''} ${frame.portrait ? 'sequence-portrait' : ''} ${frame.compactDesktop ? 'sequence-compact' : ''}`}
        >
          <div className="sequence-image">
            <Photo
              id={frame.id}
              viewer={{ title: frame.title, onOpen: () => onView(index) }}
            />
          </div>
          {frame.caption && <figcaption>{frame.caption}</figcaption>}
        </figure>
      ))}
    </div>
  );
}
