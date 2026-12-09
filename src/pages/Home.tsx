import { Link } from 'react-router-dom';
import ButtonLink from '../components/ButtonLink';
import Photo from '../components/Photo';
import { collectionPhotoId } from '../data/photoPlacements';
import { studioContacts } from '../data/contacts';
import { categories, collections, type Category } from '../data/portfolio';

export default function Home() {
  return (
    <main className="flex-1">
      <section className="page-shell grid items-center gap-5 pb-10 pt-6 md:grid-cols-12 md:gap-8 md:py-16">
        <div className="flex flex-col items-start gap-5 md:col-span-5 md:gap-6">
          <div className="w-12 border-t border-gold" />
          <h1 className="heading-serif text-[32px] leading-[1.15] md:text-[56px]">
            Some moments stay with you.
          </h1>
          <p className="kicker">Portrait · Wedding · Travel</p>
          <p className="max-w-prose text-sm leading-7 text-on-muted md:text-base">
            Quiet documentary stories crafted like a printed album—preserving
            natural light, family warmth, and unhurried moments across India.
          </p>
          <ButtonLink to="/work">Explore Our Work</ButtonLink>
        </div>
        <figure className="order-first md:order-none md:col-span-7">
          <div className="aspect-[4/3] overflow-hidden rounded-sm bg-surface-image md:aspect-[3/2]">
            <Photo id="home:hero" />
          </div>
          <figcaption className="mt-3 hidden justify-between gap-4 text-xs text-on-muted md:flex">
            <span>Morning quiet before the pheras, Ahmedabad</span>
            <span className="kicker shrink-0">Wedding</span>
          </figcaption>
        </figure>
      </section>
      <section className="border-t border-outline">
        <div className="page-shell py-10 md:py-16">
          <div className="mb-7 flex items-end justify-between gap-4 md:mb-10">
            <div>
              <p className="kicker">Collections</p>
              <h2 className="heading-serif mt-1 text-3xl md:text-[40px]">
                Our Work
              </h2>
            </div>
            <Link
              to="/work"
              className="shrink-0 border-b border-gold pb-1 text-xs md:text-sm"
            >
              View all stories
            </Link>
          </div>
          <div className="grid gap-8 md:grid-cols-12 md:items-start md:gap-8">
            {categories.map((category) => (
              <CollectionCard key={category} category={category} />
            ))}
          </div>
        </div>
      </section>
      <section id="about" className="border-t border-outline">
        <div className="page-shell grid gap-8 py-10 md:grid-cols-12 md:py-16">
          <div className="md:col-span-4">
            <p className="kicker">The Studio</p>
            <h2 className="heading-serif mt-1 text-3xl md:text-[40px]">
              Meet the Team
            </h2>
            <p className="mt-3 text-sm leading-6 text-on-muted">
              Two brothers working side by side—one watching the quiet gestures,
              the other framing the light.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 md:col-span-8">
            {studioContacts.map((contact) => (
              <TeamCard
                key={contact.id}
                name={contact.name}
                focus={contact.focus}
                description={contact.bio}
              />
            ))}
          </div>
        </div>
      </section>
      <section className="border-t border-outline">
        <div className="page-shell py-10 md:py-16">
          <div className="flex flex-col gap-6 border border-outline bg-surface-low p-6 md:flex-row md:items-center md:justify-between md:px-10 md:py-12">
            <div>
              <h2 className="heading-serif text-3xl md:text-[40px]">
                Tell us what you’re planning.
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-on-muted">
                Share your dates, city, or a story you felt drawn to—we’ll reply
                personally on WhatsApp.
              </p>
            </div>
            <ButtonLink to="/enquiry">Start an Enquiry</ButtonLink>
          </div>
        </div>
      </section>
    </main>
  );
}

const collectionLayout = {
  Wedding: { frame: 'aspect-[16/9]', span: 'md:col-span-7' },
  Portrait: { frame: 'aspect-[3/4]', span: 'md:col-span-5' },
  Travel: { frame: 'aspect-[3/2] md:aspect-[16/9]', span: 'md:col-span-7' },
};

function CollectionCard({ category }: { category: Category }) {
  const { description } = collections[category];
  const { frame, span } = collectionLayout[category];

  return (
    <article className={`group relative ${span}`}>
      <div className={`overflow-hidden rounded-sm bg-surface-image ${frame}`}>
        <Photo
          id={collectionPhotoId(category)}
          className="transition-transform duration-500 group-hover:scale-[1.015]"
        />
      </div>
      <div className="flex items-center justify-between gap-4 border-b border-outline py-4">
        <h3 className="heading-serif text-2xl transition-colors group-hover:text-gold-ink md:text-[30px]">
          <Link
            to={`/work?category=${category.toLowerCase()}`}
            className="after:absolute after:inset-0"
            aria-label={`${category} photography collection`}
          >
            {category}
          </Link>
        </h3>
        <span className="text-right text-xs text-on-muted">{description}</span>
      </div>
    </article>
  );
}

function TeamCard({
  name,
  focus,
  description,
}: {
  name: string;
  focus: string;
  description: string;
}) {
  return (
    <article className="flex flex-col gap-3 border border-outline bg-surface-low p-5">
      <header className="border-l-2 border-gold pl-3">
        <h3 className="heading-serif text-xl">{name}</h3>
        <p className="kicker mt-1">{focus}</p>
      </header>
      <p className="text-sm leading-6 text-on-muted">{description}</p>
    </article>
  );
}
