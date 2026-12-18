import { useState } from 'react';
import { Link } from 'react-router-dom';
import { aboutHeroSizes } from '../data/aboutHeroLayout';
import {
  founderReview,
  getAboutStory,
  getReviewArtwork,
  type StoryPhoto,
} from '../data/aboutStory';
import './about-editorial.css';

const arrow = <span aria-hidden="true">↗</span>;
const homeSizes =
  '(max-width: 699px) calc(100vw - 40px), (max-width: 1180px) 46vw, 540px';
const profileSizes =
  '(max-width: 469px) calc(100vw - 40px), (max-width: 699px) 390px, (max-width: 1400px) 28vw, 390px';
const srcset = (variants: StoryPhoto['variants']) =>
  variants?.map(({ src, width }) => `${src} ${width}w`).join(', ');

function EditorialImage({
  image,
  sizes,
  priority = false,
  caption,
}: {
  image?: StoryPhoto;
  sizes: string;
  priority?: boolean;
  caption?: string;
}) {
  const [failedSource, setFailedSource] = useState<string>();
  if (!image || failedSource === image.src) return null;

  return (
    <figure className="brothers-image">
      <picture>
        {!!image.avif?.length && (
          <source type="image/avif" srcSet={srcset(image.avif)} sizes={sizes} />
        )}
        <img
          src={image.src}
          srcSet={srcset(image.variants)}
          sizes={image.variants?.length ? sizes : undefined}
          width={image.width}
          height={image.height}
          alt={image.alt}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          decoding="async"
          onError={() => setFailedSource(image.src)}
        />
      </picture>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

export function HomeAboutEditorial() {
  const { story } = getAboutStory();
  const { heading, description } = story?.homepage ?? founderReview.homepage;
  return (
    <section
      className="brothers-editorial brothers-shell brothers-home"
      id="about"
      aria-labelledby="brothers-home-title"
    >
      <div className="brothers-copy">
        <p className="editorial-overline">The people behind the lens</p>
        <h2 id="brothers-home-title">
          {heading[0]}
          <br />
          <em>{heading[1]}</em>
        </h2>
        <p>{description}</p>
        <Link className="editorial-link" to="/about">
          Meet the Brothers {arrow}
        </Link>
      </div>
      <EditorialImage
        image={story?.homepage.photo ?? getReviewArtwork('courtyard')}
        sizes={homeSizes}
        caption={story?.homepage.photo ? undefined : 'Conceptual illustration'}
      />
    </section>
  );
}

const principles = [
  ['Authentic moments', 'Real emotions, naturally captured.'],
  ['Thoughtful storytelling', 'Every frame has a purpose.'],
  [
    'Personal connection',
    'A family behind the lens, capturing the moments that bring families together.',
  ],
];

export function AboutEditorial() {
  const { story } = getAboutStory();
  const storyHeading = story?.closing ?? founderReview.closing;
  const showArtworkNote = founderReview.profiles.some(
    ({ id }, index) =>
      !story?.brothers[index]?.portrait && getReviewArtwork(id),
  );

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="brothers-editorial brothers-page"
    >
      <section
        className="brothers-shell brothers-hero"
        aria-labelledby="brothers-title"
      >
        <div className="brothers-copy">
          <p className="editorial-overline">The story behind Shree Capture</p>
          <h1 id="brothers-title">
            {founderReview.headline[0]}
            <br />
            {founderReview.headline[1]}
            <br />
            <em>{founderReview.headline[2]}</em>
          </h1>
          <p>{founderReview.supporting}</p>
          <p className="brothers-established">
            Established {founderReview.established}
          </p>
        </div>
        <EditorialImage
          image={story?.hero ?? getReviewArtwork('courtyard')}
          sizes={aboutHeroSizes}
          priority
          caption={story?.hero ? undefined : 'Conceptual illustration'}
        />
      </section>

      <section
        className="brothers-shell brothers-story"
        aria-labelledby="brothers-story-title"
      >
        <div className="brothers-copy">
          <p className="editorial-overline">Our story</p>
          <h2 id="brothers-story-title">
            {storyHeading[0]}
            <br />
            <em>{storyHeading[1]}</em>
          </h2>
          <p aria-hidden="true" className="brothers-story-year">
            {founderReview.established}
          </p>
        </div>
        <div className="brothers-copy brothers-story-text">
          {(story?.story.paragraphs ?? founderReview.paragraphs).map(
            (paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ),
          )}
        </div>
        <EditorialImage image={story?.story.photo} sizes={aboutHeroSizes} />
      </section>

      <section
        className="brothers-shell brothers-meet"
        aria-labelledby="brothers-meet-title"
      >
        <header className="brothers-copy">
          <p className="editorial-overline">The people behind the lens</p>
          <h2 id="brothers-meet-title">
            Different perspectives. <em>One heart.</em>
          </h2>
          {showArtworkNote && (
            <p className="brothers-art-note">
              Conceptual illustrations of each creative role.
            </p>
          )}
        </header>
        <div className="brothers-portraits">
          {founderReview.profiles.map((profile, index) => {
            const brother = story?.brothers[index];
            return (
              <article key={profile.id}>
                <EditorialImage
                  image={brother?.portrait ?? getReviewArtwork(profile.id)}
                  sizes={profileSizes}
                />
                <div className="brothers-profile">
                  <h3>{brother?.name ?? profile.name}</h3>
                  <p className="editorial-overline">
                    {brother?.role ?? profile.role}
                  </p>
                  <p>{brother?.introduction ?? profile.introduction}</p>
                  {brother?.approach && <p>{brother.approach}</p>}
                  {brother?.quote && <blockquote>“{brother.quote}”</blockquote>}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section
        className="brothers-belief"
        aria-labelledby="brothers-belief-title"
      >
        <div className="brothers-shell">
          <header className="brothers-copy">
            <p className="editorial-overline">Our philosophy</p>
            <h2 id="brothers-belief-title">
              {story?.philosophy.heading ?? (
                <>
                  More than just <em>photographs.</em>
                </>
              )}
            </h2>
            <p>
              {story?.philosophy.text ??
                'We believe the most meaningful stories are found in the moments that happen naturally.'}
            </p>
          </header>
          <ul className="brothers-principles">
            {principles.map(([name, detail]) => (
              <li key={name}>
                <h3>{name}</h3>
                <p>{detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        className="brothers-invitation"
        aria-labelledby="brothers-invitation-title"
      >
        <div className="brothers-shell">
          <h2 id="brothers-invitation-title">
            Every family has a story.
            <br />
            <em>We’d love to tell yours.</em>
          </h2>
          <div className="brothers-actions">
            <Link className="primary-action" to="/enquiry">
              Let’s Tell Your Story {arrow}
            </Link>
            <Link className="editorial-link" to="/work">
              Explore Our Work {arrow}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
