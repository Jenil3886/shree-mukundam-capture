import { Link } from 'react-router-dom';
import { storyCoverId } from '../../data/photoPlacements';
import type { Story } from '../../data/portfolio';
import Photo from '../Photo';

const frames = {
  portrait: 'aspect-[3/4]',
  wide: 'aspect-[16/10]',
  landscape: 'aspect-[3/2]',
  standard: 'aspect-[4/3]',
};

type StoryCardProps = {
  story: Story;
  frame: keyof typeof frames;
  className?: string;
  headingLevel?: 2 | 3;
};

export default function StoryCard({
  story,
  frame,
  className,
  headingLevel = 2,
}: StoryCardProps) {
  const Heading = `h${headingLevel}` as const;
  return (
    <article
      data-reveal
      className={`story-card group relative ${className ?? ''}`}
    >
      <div
        className={`overflow-hidden rounded-sm bg-surface-image ${frames[frame]}`}
      >
        <Photo id={storyCoverId(story.slug)} />
      </div>
      <div className="flex items-baseline justify-between gap-3 border-b border-outline py-3">
        <Heading className="heading-serif text-2xl leading-tight group-hover:text-gold-ink md:text-[30px]">
          <Link
            to={`/story/${story.slug}`}
            className="after:absolute after:inset-0"
          >
            {story.cardTitle ?? story.title}
          </Link>
        </Heading>
        <span className="kicker shrink-0">{story.category}</span>
      </div>
    </article>
  );
}
