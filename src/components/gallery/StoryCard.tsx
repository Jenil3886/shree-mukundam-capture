import { Link } from 'react-router-dom';
import { storyCoverId } from '../../data/photoPlacements';
import type { Story } from '../../data/portfolio';
import Photo from '../Photo';

type Props = {
  story: Story;
  frame: Story['frame'];
  headingLevel?: 2 | 3;
  onView?: () => void;
};

export default function StoryCard({
  story,
  frame,
  headingLevel = 2,
  onView,
}: Props) {
  const Heading = `h${headingLevel}` as const;
  const title = story.cardTitle ?? story.title;
  return (
    <article className={`story-card frame-${frame}`} data-reveal>
      <div className="story-card-photo">
        <Photo
          id={storyCoverId(story.slug)}
          sizes="(max-width: 1050px) 45vw, 30vw"
        />
        {onView && (
          <button
            className="photo-expand"
            type="button"
            onClick={onView}
            aria-label={`View photograph: ${title}`}
          >
            ⤢
          </button>
        )}
      </div>
      <div className="story-card-copy">
        <p className="kicker">
          {story.category} · {story.location}
        </p>
        <Heading>
          <Link to={`/story/${story.slug}`}>{title}</Link>
        </Heading>
        <p>{story.description}</p>
        <Link
          className="text-action"
          to={`/story/${story.slug}`}
          aria-label={`Read story: ${title}`}
        >
          View story <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </article>
  );
}
