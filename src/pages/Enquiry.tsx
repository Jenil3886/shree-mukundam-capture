import { publicEnquiryOrigin } from '../components/studio/deployment';
import { useSearchParams } from 'react-router-dom';
import { collectionPhotoId, storyCoverId } from '../data/photoPlacements';
import Photo from '../components/Photo';
import DirectContact from '../components/enquiry/DirectContact';
import EnquiryForm from '../components/enquiry/EnquiryForm';
import { findCategory, stories } from '../data/portfolio';
import './enquiry.css';

export default function Enquiry() {
  const [params, setParams] = useSearchParams();
  const storyTitle = params.get('story') || undefined;
  const story = stories.find((item) => item.title === storyTitle);
  const suggestedEvent =
    findCategory(params.get('category')) ?? story?.category;
  const category = suggestedEvent ?? 'Portrait';

  function clearStory() {
    const next = new URLSearchParams(params);
    next.delete('story');
    if (suggestedEvent && !next.has('category'))
      next.set('category', suggestedEvent);
    setParams(next, { replace: true });
  }

  const publicEnquiry = publicEnquiryOrigin
    ? new URL('/enquiry', publicEnquiryOrigin)
    : undefined;
  if (publicEnquiry) publicEnquiry.search = params.toString();

  return (
    <main id="main-content" tabIndex={-1} className="enquiry-page flex-1">
      <header className="enquiry-opening page-shell">
        <div className="enquiry-intro">
          <p className="editorial-overline">Contact Shree Capture</p>
          <h1 className="editorial-title">
            Tell us what you’re <em>planning.</em>
          </h1>
          <p>
            Planning a wedding, film or portrait session in Surat? Share your plans or contact us directly to check availability for another location.
          </p>
        </div>
        <div className="enquiry-opening-photo">
          <Photo
            id={story ? storyCoverId(story.slug) : collectionPhotoId(category)}
            priority
            sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1200px) 40vw, 460px"
          />
        </div>
      </header>
      <div className="enquiry-workspace page-shell">
        <section className="enquiry-panel" aria-label="Your enquiry">
          {storyTitle && (
            <article className="enquiry-selected-story">
              <div className="flex min-w-0 items-center gap-3">
                {story && (
                  <div className="h-16 w-12 shrink-0 overflow-hidden rounded-sm lg:h-20 lg:w-16">
                    <Photo
                      id={storyCoverId(story.slug)}
                      editor={false}
                      sizes="64px"
                    />
                  </div>
                )}
                <div className="min-w-0 break-words">
                  <p className="kicker">Selected Story</p>
                  <h2 className="heading-serif text-xl lg:text-2xl">
                    {storyTitle}
                  </h2>
                  <p className="text-xs text-on-muted">
                    Category: {story?.category ?? category}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={clearStory}
                className="enquiry-text-button"
              >
                Clear
              </button>
            </article>
          )}
          {publicEnquiry ? (
            <a className="primary-action" href={publicEnquiry.href}>
              Continue to the public enquiry form
            </a>
          ) : (
            <EnquiryForm suggestedEvent={suggestedEvent} story={storyTitle} />
          )}
        </section>
        <DirectContact />
      </div>
    </main>
  );
}
