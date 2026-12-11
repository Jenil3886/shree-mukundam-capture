import { useSearchParams } from 'react-router-dom';
import StoryCard from '../components/gallery/StoryCard';
import { categories, findCategory, stories } from '../data/portfolio';

export default function OurWork() {
  const [params, setParams] = useSearchParams();
  const active = findCategory(params.get('category'));
  const visible = active
    ? stories.filter((story) => story.category === active)
    : stories;

  return (
    <main className="portfolio-page page-shell flex-1">
      <div className="mb-8 flex flex-col gap-6 lg:mb-10">
        <div className="portfolio-heading">
          <div>
            <p className="kicker section-index">The collected stories</p>
            <h1 className="editorial-title">Our Work</h1>
          </div>
          <p>
            Portraits, celebrations and places. A collection of moments we keep
            coming back to.
          </p>
        </div>
        <div
          role="group"
          aria-label="Filter shoots by category"
          className="flex flex-wrap gap-x-6 border-b border-outline lg:gap-x-8"
        >
          {[undefined, ...categories].map((category) => (
            <button
              key={category ?? 'all'}
              type="button"
              aria-pressed={category === active}
              onClick={() =>
                setParams(category ? { category: category.toLowerCase() } : {})
              }
              className={`border-b-2 pb-3 text-sm ${category === active ? 'border-gold text-espresso' : 'border-transparent text-on-muted hover:text-espresso'}`}
            >
              {category ?? 'All'}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 items-start gap-x-6 gap-y-8 md:grid-cols-12 md:gap-y-12">
        {visible.map((story) => (
          <StoryCard
            key={story.slug}
            story={story}
            frame={story.frame}
            className={
              story.frame === 'portrait'
                ? 'md:col-span-4'
                : story.frame === 'wide'
                  ? 'md:col-span-8'
                  : 'md:col-span-6'
            }
          />
        ))}
      </div>
    </main>
  );
}
