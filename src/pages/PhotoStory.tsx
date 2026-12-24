import { services } from '../data/services';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Photo from '../components/Photo';
import PhotoViewer from '../components/gallery/PhotoViewer';
import StoryGallery from '../components/story/StoryGallery';
import { galleryPhotoId, storyCoverId } from '../data/photoPlacements';
import { stories, type Story } from '../data/portfolio';
import NotFound from './NotFound';

export default function PhotoStory() {
  const { slug } = useParams();
  const story = stories.find((item) => item.slug === slug);
  return story ? (
    <StoryFeature key={story.slug} story={story} />
  ) : (
    <NotFound story />
  );
}

function StoryFeature({ story }: { story: Story }) {
  const [open, setOpen] = useState<number>();
  const title = story.cardTitle ?? story.title;
  const lead = story.gallery[0];
  const cover = {
    id: lead ? galleryPhotoId(story.slug, lead.id) : storyCoverId(story.slug),
    title,
  };
  const frames = (lead ? story.gallery.slice(1) : []).map((photo) => ({
    ...photo,
    id: galleryPhotoId(story.slug, photo.id),
    title: photo.caption ?? title,
  }));
  const service = services.find((item) => item.category === story.category);
  const index = stories.indexOf(story);
  const previous = stories[(index - 1 + stories.length) % stories.length];
  const next = stories[(index + 1) % stories.length];
  const work = `/work?category=${story.category.toLowerCase()}`;
  const enquiry = `/enquiry?${new URLSearchParams({ category: story.category, story: story.title })}`;

  return (
    <main id="main-content" tabIndex={-1} className="story-page flex-1">
      <header
        className={`feature-opening ${story.frame === 'portrait' ? 'feature-portrait' : ''}`}
      >
        <div className="feature-image">
          <Photo
            id={cover.id}
            sizes="(max-width: 767px) 100vw, 75vw"
            priority
            viewer={{ title, onOpen: () => setOpen(0) }}
          />
        </div>
        <div className="feature-heading">
          <Link className="text-action" to={work}>
            ← Back to Our Work
          </Link>
          <p className="kicker">
            {story.category} · {story.location}
          </p>
          <h1 className="editorial-title">{title}</h1>
          <p>{story.description}</p>
          {lead?.caption && <p className="feature-caption">{lead.caption}</p>}
        </div>
      </header>
      {frames.length > 0 && (
        <StoryGallery
          frames={frames}
          onView={(photoIndex) => setOpen(photoIndex + 1)}
        />
      )}
      <section className="story-note">
        <h2>{story.note.heading}</h2>
        <p>{story.note.text}</p>
        {story.slug === 'afternoon-colonnade-portraits' && (
          <p>
            <Link className="editorial-link" to="/story/outdoor-portraits">
              See the full portrait sequence ↗
            </Link>
          </p>
        )}
        <Link className="editorial-link" to={service?.path ?? work}>
          {service ? service.label + ' in Surat' : 'Explore travel photography'}{' '}
          ↗
        </Link>
      </section>
      <section className="story-inquiry page-shell">
        <div>
          <h2 className="editorial-title">
            Let’s make something <em>meaningful.</em>
          </h2>
          <p>Tell us about the shoot you have in mind.</p>
        </div>
        <Link className="primary-action" to={enquiry}>
          Enquire about this story <span aria-hidden="true">↗</span>
        </Link>
      </section>
      <nav className="story-pagination page-shell" aria-label="More stories">
        {[previous, next].map((item, position) => (
          <Link key={item.slug} to={`/story/${item.slug}`}>
            <div className="story-neighbor-photo">
              <Photo
                id={storyCoverId(item.slug)}
                editor={false}
                decorative
                sizes="(max-width: 767px) 45vw, 28vw"
              />
            </div>
            <span className="kicker">
              {position ? 'Next story →' : '← Previous story'}
            </span>
            <strong>{item.cardTitle ?? item.title}</strong>
          </Link>
        ))}
      </nav>
      {open !== undefined && (
        <PhotoViewer
          items={[cover, ...frames]}
          start={open}
          onClose={() => setOpen(undefined)}
        />
      )}
    </main>
  );
}
