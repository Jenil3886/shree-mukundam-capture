import ServiceLinks from '../components/ServiceLinks';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PhotoViewer from '../components/gallery/PhotoViewer';
import StoryCard from '../components/gallery/StoryCard';
import { collectionPhotoId, storyCoverId } from '../data/photoPlacements';
import Photo from '../components/Photo';
import { categories, findCategory, stories } from '../data/portfolio';

export default function OurWork({ editorial = false }: { editorial?: boolean }) {
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState<number>();
  const active = findCategory(params.get('category'));
  const visible = active
    ? stories.filter((story) => story.category === active)
    : stories;
  const items = visible.map((story) => ({
    id: storyCoverId(story.slug),
    title: story.cardTitle ?? story.title,
  }));

  return (
    <main id="main-content" tabIndex={-1} className={'portfolio-page flex-1' + (editorial ? ' editorial-story-index' : '')}>
      <header className="work-masthead">
        <div className="work-masthead-image"><Photo id={collectionPhotoId(active ?? 'Wedding')} editor={false} decorative priority sizes="100vw" /></div>
        <div className="work-masthead-shade" aria-hidden="true" />
        <div className="page-shell">
          <p className="kicker">{editorial ? 'Behind the photographs' : 'The collected stories'}</p>
          <h1 className="editorial-title">
            {editorial ? <>Photo <em>Stories</em></> : <>Our <em>Work</em></>}
          </h1>
          <p>
            {editorial
              ? 'Look closer at the light and framing in each story, with ideas for planning your own photographs.'
              : 'Browse the photography portfolio by wedding, portrait or travel collection.'}
          </p>
        </div>
      </header>
      <div className="page-shell">
        <div
          className="work-filters"
          role="group"
          aria-label="Filter shoots by category"
        >
          {[undefined, ...categories].map((category) => (
            <button
              key={category ?? 'all'}
              type="button"
              aria-pressed={category === active}
              onClick={() => {
                if (category === active) return;
                setOpen(undefined);
                setParams(
                  category ? { category: category.toLowerCase() } : {},
                  { preventScrollReset: true },
                );
              }}
            >
              {category ?? 'All'}
            </button>
          ))}
          <span className="work-count" aria-live="polite">
            {visible.length} stories
          </span>
        </div>
        <div className="work-masonry" key={active ?? 'all'}>
          {visible.map((story, index) => (
            <StoryCard
              key={story.slug}
              story={story}
              editorial={editorial}
              frame={story.frame}
              onView={() => setOpen(index)}
            />
          ))}
        </div>
      </div>
      <ServiceLinks />
      {open !== undefined && items[open] && (
        <PhotoViewer
          key={active ?? 'all'}
          items={items}
          start={open}
          onClose={() => setOpen(undefined)}
        />
      )}
    </main>
  );
}
