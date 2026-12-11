import { Link, useParams } from 'react-router-dom';
import ButtonLink from '../components/ButtonLink';
import StoryGallery from '../components/story/StoryGallery';
import { stories } from '../data/portfolio';

export default function PhotoStory() {
  const { slug } = useParams();
  const story = stories.find((item) => item.slug === slug);

  if (!story) {
    return (
      <main className="page-shell flex-1 py-12">
        <h1 className="heading-serif mb-4 text-3xl">Story not found</h1>
        <ButtonLink to="/work">Back to Our Work</ButtonLink>
      </main>
    );
  }

  const enquiry = `/enquiry?${new URLSearchParams({ category: story.category, story: story.title })}`;

  return (
    <main className="story-page page-shell flex-1 space-y-8 py-10 lg:space-y-14 lg:py-20">
      <header className="space-y-4">
        <Link
          to={`/work?category=${story.category.toLowerCase()}`}
          className="text-sm text-on-muted hover:text-espresso"
        >
          ← Back to Our Work
        </Link>
        <p className="kicker">
          {story.category} · {story.location}
        </p>
        <h1 className="heading-serif text-[32px] leading-tight lg:text-[56px]">
          {story.cardTitle ?? story.title}
        </h1>
        <p className="max-w-2xl text-sm leading-7 text-on-muted md:text-base">
          {story.description}
        </p>
      </header>
      <StoryGallery story={story} />
      <section className="flex flex-col items-start justify-between gap-4 border-t border-outline pt-6 md:flex-row md:items-center md:pt-12">
        <div>
          <h2 className="heading-serif text-3xl md:text-[40px]">
            Let’s make something meaningful.
          </h2>
          <p className="mt-2 text-sm text-on-muted">
            Tell us about the shoot you have in mind.
          </p>
        </div>
        <ButtonLink to={enquiry}>Enquire about this story</ButtonLink>
      </section>
    </main>
  );
}
