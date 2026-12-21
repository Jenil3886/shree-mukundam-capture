import { publicEnquiryOrigin } from '../components/studio/deployment';
import { useSearchParams } from 'react-router-dom';
import { collectionPhotoId, storyCoverId } from '../data/photoPlacements';
import Photo from '../components/Photo';
import DirectContact from '../components/enquiry/DirectContact';
import EnquiryForm from '../components/enquiry/EnquiryForm';
import { findCategory, stories, type Category } from '../data/portfolio';

export default function Enquiry() {
  const [params, setParams] = useSearchParams();
  const storyTitle = params.get('story') || undefined;
  const story = stories.find((item) => item.title === storyTitle);
  const category =
    findCategory(params.get('category')) ?? story?.category ?? 'Portrait';

  function updateSelection(value: Category, title?: string) {
    setParams(title ? { category: value, story: title } : { category: value }, {
      replace: true,
    });
  }

  const publicEnquiry = publicEnquiryOrigin
    ? new URL('/enquiry', publicEnquiryOrigin)
    : undefined;
  if (publicEnquiry) publicEnquiry.search = params.toString();

  return (
    <main id="main-content" tabIndex={-1} className="enquiry-page flex-1">
      <header className="booking-opening">
        <div className="booking-title">
          <div>
            <p className="kicker">Studio Enquiry</p>
            <h1 className="editorial-title">
              Tell us what
              <br /> you’re <em>planning.</em>
            </h1>
          </div>
        </div>
        <div className="booking-image">
          <Photo
            id={story ? storyCoverId(story.slug) : collectionPhotoId(category)}
            priority
            sizes="(max-width: 767px) 100vw, 48vw"
          />
        </div>
      </header>
      <div className="booking-workspace page-shell">
        <section className="booking-form" aria-label="Your enquiry">
          <p className="mb-4 text-sm text-on-muted">Tell us if you’re planning a wedding, engagement, pre-wedding portrait session or another event. You can also ask about candid photography and cinematic wedding films.</p>
          {storyTitle && (
            <article className="flex items-center justify-between gap-3 rounded-sm border border-outline bg-surface-card p-4">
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
                onClick={() => updateSelection(category)}
                className="shrink-0 border-b border-outline text-xs text-on-muted"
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
            <EnquiryForm
              category={category}
              story={storyTitle}
              onCategoryChange={(value) =>
                updateSelection(
                  value,
                  value === category ? storyTitle : undefined,
                )
              }
            />
          )}
        </section>
        <DirectContact />
      </div>
    </main>
  );
}
