import { useSearchParams } from 'react-router-dom';
import { storyCoverId } from '../data/photoPlacements';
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

  return (
    <main className="enquiry-page page-shell flex-1 lg:max-w-[1150px]">
      <div className="grid items-start gap-8 lg:grid-cols-12">
        <section className="flex min-w-0 flex-col gap-6 lg:col-span-7 lg:gap-8">
          <div>
            <p className="kicker">Studio Enquiry</p>
            <h1 className="heading-serif mt-1 text-balance text-[32px] leading-tight lg:text-[56px]">
              Tell us what you’re planning.
            </h1>
          </div>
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
        </section>
        <div className="lg:col-span-5">
          <DirectContact />
        </div>
      </div>
    </main>
  );
}
