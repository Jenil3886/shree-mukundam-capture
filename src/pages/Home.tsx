import ServiceLinks from '../components/ServiceLinks';
import { HomeAboutEditorial } from '../components/AboutEditorial';
import { getAboutStory } from '../data/aboutStory';
import { Link } from 'react-router-dom';
import Photo from '../components/Photo';
import { collectionPhotoId, storyCoverId } from '../data/photoPlacements';
import { stories } from '../data/portfolio';

const openingStories = [stories[1], stories[0], stories[2], stories[3], stories[4], stories[5]];
const openingSizes = [
  '(max-width: 767px) 50vw, 33vw',
  '(max-width: 767px) 25vw, 17vw',
  '(max-width: 767px) 25vw, 33vw',
  '(max-width: 767px) 50vw, 17vw',
  '(max-width: 767px) 50vw, 17vw',
  '(max-width: 767px) 50vw, 33vw',
];
const featuredStories = [stories[1], stories[3], stories[2]];
const moments = [stories[6], stories[7], stories[4], stories[0], stories[2], stories[3], stories[5], stories[1]].filter(Boolean);

export default function Home() {
  const { visible: showAboutStory } = getAboutStory();
  return (
    <main id="main-content" tabIndex={-1} className="new-home">
      <section className="mosaic-opening" aria-labelledby="home-heading">
        <div className="opening-mosaic" aria-hidden="true">
          {openingStories.map((story, index) => (
            <div className={`opening-frame opening-frame-${index + 1}`} key={story.slug}>
              <Photo id={storyCoverId(story.slug)} editor={false} priority={index === 0} decorative sizes={openingSizes[index]} />
            </div>
          ))}
        </div>
        <div className="opening-wash" />
        <div className="opening-welcome">
          <p>Photography &amp; cinematography · Surat, Gujarat</p>
          <h1 id="home-heading">Shree <em>Capture</em></h1>
          <span>Photographs, felt for a lifetime</span>
          <Link to="/work">Enter the collection <span aria-hidden="true">↗</span></Link>
        </div>
        <a className="opening-index" href="#about">Scroll to explore <span aria-hidden="true">↓</span></a>
      </section>

      <section className="home-collections" aria-labelledby="collections-heading">
        <div className="collections-heading"><p className="editorial-overline">Three ways of seeing</p><h2 id="collections-heading">Each day has its own <em>feeling.</em></h2></div>
        <div className="collection-ribbon">
          {(['Wedding', 'Portrait', 'Travel'] as const).map((category, index) => (
            <Link to={`/work?category=${category.toLowerCase()}`} className={`collection-item collection-item-${index + 1}`} key={category}>
              <Photo id={collectionPhotoId(category)} editor={false} sizes="(max-width: 767px) 80vw, 34vw" />
              <span className="collection-name">{category}</span><span className="collection-number">0{index + 1}</span>
            </Link>
          ))}
        </div>
      </section>

      <ServiceLinks />
      {showAboutStory ? <HomeAboutEditorial /> : <section className="home-introduction" id="about">
        <figure className="introduction-image">
          <Photo id="home:hero" editor={false} sizes="(max-width: 767px) 90vw, 35vw" />
          <figcaption>A quiet moment before the day begins</figcaption>
        </figure>
        <div className="introduction-copy">
          <p className="editorial-overline">The way we see it</p>
          <h2>Let the day unfold.<br />We’ll keep what <em>matters.</em></h2>
          <p>We’re three brothers behind Shree Capture, a photography and cinematography studio serving Surat, Gujarat. We photograph weddings, portraits and journeys. The in-between moments often become the ones we return to.</p>
          <Link className="editorial-link" to="/about">A little about the studio <span aria-hidden="true">↗</span></Link>
          <span className="signature-word">Shree Capture</span>
        </div>
      </section>}

      <section className="home-stories" id="selected-stories">
        <header className="section-title-row">
          <div><p className="editorial-overline">A few stories, kept close</p><h2>Recently <em>remembered</em></h2></div>
          <Link className="editorial-link" to="/stories">All stories <span aria-hidden="true">↗</span></Link>
        </header>
        <div className="editorial-projects">
          {featuredStories.map((story, index) => (
            <article className={`editorial-project editorial-project-${index + 1}`} key={story.slug}>
              <Link to={`/story/${story.slug}`} aria-label={`Open ${story.title}`}>
                <Photo id={storyCoverId(story.slug)} editor={false} sizes="(max-width: 767px) 88vw, 50vw" />
              </Link>
              <div className="project-caption"><p>{story.category} <span>·</span> {story.location}</p><h3><Link to={`/story/${story.slug}`}>{story.cardTitle ?? story.title}</Link></h3></div>
            </article>
          ))}
        </div>
      </section>

      <section className="favorite-moments" aria-labelledby="moments-heading">
        <header><p className="editorial-overline">A living album</p><h2 id="moments-heading">Our favorite <em>moments</em></h2><p>Small glimpses from the stories we’ve photographed.</p></header>
        <div className="moments-mosaic">
          {moments.map((story, index) => <Link to={`/story/${story.slug}`} className={`moment moment-${index + 1}`} aria-label={`View ${story.title}`} key={`${story.slug}-${index}`}><Photo id={storyCoverId(story.slug)} editor={false} sizes="(max-width: 767px) 50vw, 25vw" /></Link>)}
        </div>
      </section>

      <section className="home-closing">
        <p className="editorial-overline">When you’re ready</p>
        <h2>Tell us about the day<br />you’re <em>dreaming of.</em></h2>
        <Link className="editorial-link" to="/enquiry">Begin a conversation <span aria-hidden="true">↗</span></Link>
      </section>
    </main>
  );
}
