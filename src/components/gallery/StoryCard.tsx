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
};

export default function StoryCard({ story, frame, className }: StoryCardProps) {
  return (
    <article className={`group relative ${className ?? ''}`}>
      <div
        className={`overflow-hidden rounded-sm bg-surface-image ${frames[frame]}`}
      >
        <Photo
          id={storyCoverId(story.slug)}
          className="transition-transform duration-300 group-hover:scale-[1.015]"
        />
      </div>
      <div className="flex items-baseline justify-between gap-3 border-b border-outline py-3">
        <h2 className="heading-serif text-xl leading-tight group-hover:text-gold-ink md:text-2xl">
          <Link
            to={`/story/${story.slug}`}
            className="after:absolute after:inset-0"
          >
            {story.cardTitle ?? story.title}
          </Link>
        </h2>
        <span className="kicker shrink-0">{story.category}</span>
      </div>
    </article>
  );
}
