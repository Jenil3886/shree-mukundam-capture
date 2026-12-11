import { Link } from 'react-router-dom';
import Photo from '../components/Photo';
import StoryCard from '../components/gallery/StoryCard';
import { collectionPhotoId, storyCoverId } from '../data/photoPlacements';
import { studioContacts, formatPhone } from '../data/contacts';
import { categories, collections, stories } from '../data/portfolio';

export default function Home() {
  return (
    <main className="home-page flex-1">
      <section
        className="immersive-hero"
        aria-label="Shree Capture photography"
      >
        <div className="hero-photograph" data-opening="image">
          <Photo id="home:hero" />
        </div>
        <div className="hero-shade" aria-hidden="true" />
        <div className="hero-copy">
          <p className="light-kicker" data-opening="eyebrow">
            Shree Capture · Portrait / Wedding / Travel
          </p>
          <h1 className="hero-title" data-opening="headline">
            Some moments
            <br />
            <em>stay with you.</em>
          </h1>
          <div className="hero-actions" data-opening="actions">
            <Link className="editorial-link light-link" to="/work">
              Explore Our Work <span aria-hidden="true">↗</span>
            </Link>
            <Link className="light-action" to="/enquiry">
              Enquire About Your Shoot <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
        <p className="hero-caption">
          Morning quiet before the pheras
          <br />
          <span>Ahmedabad, Gujarat</span>
        </p>
        <a
          className="hero-scroll"
          href="#introduction"
          aria-label="Discover the studio"
        >
          Scroll to discover <span aria-hidden="true">↓</span>
        </a>
      </section>

      <section
        id="introduction"
        className="page-shell editorial-intro section-space"
      >
        <div className="intro-copy" data-reveal>
          <p className="kicker section-index">01 / A quiet way of seeing</p>
          <h2 className="editorial-title">
            Photographs that feel like <em>being there.</em>
          </h2>
          <div className="intro-note">
            <span className="fine-rule" aria-hidden="true" />
            <p>
              Natural light. Familiar faces. The little things in between. We
              make portrait, wedding and travel stories with room for life to
              unfold.
            </p>
          </div>
        </div>
        <figure className="intro-photograph" data-reveal>
          <div className="aspect-[4/5] overflow-hidden">
            <Photo id={storyCoverId('stone-courtyard-artisan')} />
          </div>
          <figcaption>
            Afternoon shade & a quiet conversation.<span>Ahmedabad</span>
          </figcaption>
        </figure>
      </section>

      <section className="page-shell selected-section section-space">
        <header className="section-heading" data-reveal>
          <div>
            <p className="kicker section-index">02 / Selected stories</p>
            <h2 className="editorial-title">
              Life, as it <em>felt.</em>
            </h2>
          </div>
          <Link className="editorial-link" to="/work">
            All stories <span aria-hidden="true">↗</span>
          </Link>
        </header>
        <div className="selected-stories">
          <StoryCard
            story={stories[1]}
            frame="wide"
            className="selected-wedding"
            headingLevel={3}
          />
          <StoryCard
            story={stories[0]}
            frame="portrait"
            className="selected-portrait"
            headingLevel={3}
          />
          <StoryCard
            story={stories[2]}
            frame="wide"
            className="selected-travel"
            headingLevel={3}
          />
        </div>
      </section>

      <section className="collection-section">
        <div className="page-shell section-space">
          <header className="section-heading" data-reveal>
            <div>
              <p className="light-kicker section-index">03 / Find your story</p>
              <h2 className="editorial-title">
                Different worlds.
                <br />
                <em>The same feeling.</em>
              </h2>
            </div>
            <p className="collection-intro">
              People, places and the moments
              <br />
              that make them yours.
            </p>
          </header>
          <div className="collection-grid">
            {categories.map((category, index) => (
              <article
                key={category}
                className="collection-item group"
                data-reveal
              >
                <div className="collection-frame">
                  <Photo id={collectionPhotoId(category)} />
                </div>
                <div className="collection-caption">
                  <span className="collection-number">0{index + 1}</span>
                  <h3>
                    <Link
                      to={`/work?category=${category.toLowerCase()}`}
                      className="collection-link"
                      aria-label={`${category} photography collection`}
                    >
                      {category}
                      <span aria-hidden="true">↗</span>
                    </Link>
                  </h3>
                </div>
                <p>{collections[category].description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="page-shell team-section section-space">
        <div data-reveal>
          <p className="kicker section-index">
            04 / The people behind Shree Capture
          </p>
          <h2 className="editorial-title">
            Three names.
            <br />
            <em>One studio.</em>
          </h2>
          <p className="team-intro">
            Jenil, Darshan and Prince. A three-person photography studio, making
            portrait, wedding and travel stories across India.
          </p>
        </div>
        <div className="team-names" data-reveal>
          {studioContacts.map((contact, index) => (
            <article key={contact.id}>
              <span className="kicker">0{index + 1}</span>
              <div>
                <h3>{contact.name}</h3>
                <a href={`tel:+${contact.phone}`}>
                  {formatPhone(contact.phone)}
                </a>
              </div>
              <a
                href={`tel:+${contact.phone}`}
                className="team-call"
                aria-label={`Call ${contact.name}`}
              >
                ↗
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="photographic-enquiry" aria-label="Plan your shoot">
        <div className="enquiry-photograph">
          <Photo id={storyCoverId('quiet-monasteries-spiti')} />
        </div>
        <div className="enquiry-shade" aria-hidden="true" />
        <div className="page-shell enquiry-invitation" data-reveal>
          <p className="light-kicker">Let’s begin a conversation</p>
          <h2>
            Every story starts
            <br />
            with <em>a moment.</em>
          </h2>
          <p>
            Tell us your dates, your place, your plans.
            <br />
            We’ll take it from there.
          </p>
          <Link className="light-action" to="/enquiry">
            Enquire About Your Shoot <span aria-hidden="true">→</span>
          </Link>
        </div>
        <p className="enquiry-image-caption">Spiti Valley, Himachal Pradesh</p>
      </section>
    </main>
  );
}
