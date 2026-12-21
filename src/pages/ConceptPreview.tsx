import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Photo from '../components/Photo';
import { collectionPhotoId, storyCoverId } from '../data/photoPlacements';
import {
  collections,
  stories,
  categories,
  type Story,
} from '../data/portfolio';
import {
  formatPhone,
  studioContacts,
  studioEmail,
  studioInstagram,
} from '../data/contacts';

type ConceptKey = 'a' | 'b' | 'c';

const conceptInfo: Record<ConceptKey, { title: string; name: string }> = {
  a: { title: 'Modern Creative Studio', name: 'STUDIO / 01' },
  b: { title: 'Cinematic Premium', name: 'STUDIO / 02' },
  c: { title: 'Contemporary Luxury', name: 'STUDIO / 03' },
};

const selectedStories: Story[] = [stories[1], stories[0], stories[2]];

function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link className="concept-brand" to="/" aria-label="Shree Capture home">
      <img
        src={light ? '/brand/shree-capture-light.png' : '/brand/shree-capture-dark.png'}
        alt="Shree Capture"
        width="900"
        height="251"
      />
    </Link>
  );
}

function ConceptNav({ theme }: { theme: ConceptKey }) {
  const [open, setOpen] = useState(false);
  const light = theme === 'b';
  return (
    <header className={`concept-nav ${light ? 'is-light' : ''}`}>
      <Brand light={light} />
      <button
        className="concept-menu-toggle"
        type="button"
        aria-expanded={open}
        aria-controls={`concept-nav-${theme}`}
        onClick={() => setOpen(!open)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setOpen(false);
        }}
      >
        {open ? 'Close' : 'Menu'} <span aria-hidden="true">{open ? '×' : '☰'}</span>
      </button>
      <nav id={`concept-nav-${theme}`} className={open ? 'is-open' : ''} aria-label="Concept navigation">
        <a href={`/work?category=wedding`}>Wedding</a>
        <a href={`/work?category=portrait`}>Portrait</a>
        <a href={`/work?category=travel`}>Travel</a>
        <a href="/work">Our work</a>
        <a href="/#about">Studio</a>
        <a className="concept-nav-cta" href="/enquiry">Enquire <span aria-hidden="true">↗</span></a>
      </nav>
    </header>
  );
}

function CategoryTiles({ variant }: { variant: ConceptKey }) {
  return (
    <div className={`concept-categories category-${variant}`} aria-label="Photography categories">
      {categories.map((category) => (
        <a href={`/work?category=${category.toLowerCase()}`} key={category}>
          <Photo id={collectionPhotoId(category)} editor={false} />
          <span>{category}</span>
          {variant === 'a' && <small>{collections[category].description}</small>}
          {variant === 'c' && <b aria-hidden="true">↗</b>}
        </a>
      ))}
    </div>
  );
}

function Project({ story, variant }: { story: Story; variant: ConceptKey }) {
  return (
    <article className={`concept-project project-${variant}`}>
      <Link className="concept-project-image" to={`/story/${story.slug}`} aria-label={`View ${story.cardTitle ?? story.title}`}>
        <Photo id={storyCoverId(story.slug)} editor={false} />
        {variant === 'b' && <span className="project-overlay">View story ↗</span>}
      </Link>
      <div className="concept-project-copy">
        <p>{story.category}<span> / </span>{story.location}</p>
        <h3><Link to={`/story/${story.slug}`}>{story.cardTitle ?? story.title}</Link></h3>
        {variant !== 'b' && <span className="project-link">View story ↗</span>}
      </div>
    </article>
  );
}

function Projects({ variant }: { variant: ConceptKey }) {
  return (
    <section className={`concept-work work-${variant}`} id="selected-work">
      <div className="concept-section-heading">
        <div><span>01 — SELECTED WORK</span><h2>Stories worth <em>keeping.</em></h2></div>
        <a href="/work">Explore all work <span aria-hidden="true">↗</span></a>
      </div>
      <div className="concept-project-grid">
        {selectedStories.map((story) => <Project key={story.slug} story={story} variant={variant} />)}
      </div>
    </section>
  );
}

function StudioBlock({ variant }: { variant: ConceptKey }) {
  return (
    <section className={`concept-studio studio-${variant}`} id="studio">
      <div className="concept-studio-image"><Photo id={storyCoverId('stone-courtyard-artisan')} editor={false} /></div>
      <div className="concept-studio-copy">
        <span>THE PEOPLE BEHIND SHREE CAPTURE</span>
        <h2>Photographs that feel like <em>being there.</em></h2>
        <p>Natural light. Familiar faces. The little things in between. We make portrait, wedding and travel stories with room for life to unfold.</p>
        <div className="concept-contacts">
          {studioContacts.map((contact) => <a key={contact.id} href={`tel:+${contact.phone}`}>{contact.name}<small>{formatPhone(contact.phone)}</small></a>)}
        </div>
      </div>
    </section>
  );
}

function ConceptFooter({ theme }: { theme: ConceptKey }) {
  return (
    <footer className={`concept-footer ${theme === 'b' ? 'is-light' : ''}`}>
      <Brand light={theme === 'b'} />
      <span>Portrait · Wedding · Travel</span>
      <nav aria-label="Concept footer"><a href="/work">Our work</a><a href="/enquiry">Enquire</a><a href={studioInstagram.url} target="_blank" rel="noreferrer">Instagram ↗</a><a href={`mailto:${studioEmail}`}>{studioEmail}</a></nav>
      <small>© {new Date().getFullYear()} Shree Capture</small>
    </footer>
  );
}

function ConceptA() {
  return (
    <>
      <section className="concept-hero hero-a">
        <div className="hero-a-copy"><span className="hero-eyebrow"><i /> DOCUMENTARY PHOTOGRAPHY · INDIA</span><h1>Real life,<br />beautifully <strong>seen.</strong></h1><p>Wedding, portrait and travel photography for the moments that matter most.</p><div className="concept-actions"><a className="action-primary" href="/work">Explore our stories <b>↗</b></a><a className="action-text" href="/enquiry">Make something together</a></div><small className="hero-index">AHMEDABAD · AVAILABLE ACROSS INDIA</small></div>
        <div className="hero-a-image"><Photo id="home:hero" editor={false} priority /><span className="image-stamp">A MOMENT, HELD CLOSE&nbsp; / &nbsp;01</span></div>
      </section>
      <CategoryTiles variant="a" />
      <Projects variant="a" />
      <StudioBlock variant="a" />
      <section className="concept-cta cta-a"><div><span>LET’S MAKE SOMETHING MEANINGFUL</span><h2>Your story looks good <strong>here.</strong></h2></div><a className="action-primary" href="/enquiry">Tell us about it <b>↗</b></a></section>
    </>
  );
}

function ConceptB() {
  return (
    <>
      <section className="concept-hero hero-b">
        <Photo id="home:hero" editor={false} priority />
        <div className="hero-b-shade" />
        <div className="hero-b-copy"><span>SHREE CAPTURE&nbsp; · &nbsp;INDIA</span><h1>Stay close<br />to the <em>feeling.</em></h1><p>Honest photographs of the days you’ll carry with you.</p><a className="action-primary" href="/work">Enter the stories <b>↗</b></a></div>
        <a className="hero-b-index" href="#selected-work">SCROLL TO EXPLORE <b>↓</b></a>
      </section>
      <section className="concept-b-category-band"><span>THREE WAYS TO SEE</span><CategoryTiles variant="b" /></section>
      <Projects variant="b" />
      <StudioBlock variant="b" />
      <section className="concept-cta cta-b"><span>THE NEXT FRAME IS YOURS</span><h2>What are we <em>celebrating?</em></h2><a className="action-primary" href="/enquiry">Start a conversation <b>↗</b></a></section>
    </>
  );
}

function ConceptC() {
  return (
    <>
      <section className="concept-hero hero-c">
        <div className="hero-c-main"><Photo id="home:hero" editor={false} priority /><span>AHMEDABAD · A WEDDING MORNING</span></div>
        <div className="hero-c-copy"><span className="hero-eyebrow">SHREE CAPTURE <i>✳</i> EST. IN INDIA</span><h1>Keep the<br />feeling <em>forever.</em></h1><p>Unscripted wedding, portrait and travel stories, photographed with heart.</p><a className="action-primary" href="/work">Discover the work <b>↗</b></a><div className="hero-c-categories"><CategoryTiles variant="c" /></div></div>
      </section>
      <Projects variant="c" />
      <StudioBlock variant="c" />
      <section className="concept-cta cta-c"><div><span>FOR THE DAYS THAT BECOME YOUR FAVORITES</span><h2>Let’s make it <em>last.</em></h2></div><a className="action-primary" href="/enquiry">Plan your photography <b>↗</b></a></section>
    </>
  );
}

export default function ConceptPreview() {
  const { conceptId = '' } = useParams();
  if (!(conceptId in conceptInfo)) {
    return <main className="concept-not-found"><h1>Choose a visual concept</h1><nav>{Object.entries(conceptInfo).map(([key, info]) => <Link key={key} to={`/__concepts/${key}`}>{info.name} · {info.title}</Link>)}</nav></main>;
  }
  const key = conceptId as ConceptKey;
  const info = conceptInfo[key];
  return (
    <div className={`concept-page concept-${key}`}>
      <div className="concept-toolbar"><Link to="/__concepts/a" aria-current={key === 'a' ? 'page' : undefined}>01 Modern studio</Link><Link to="/__concepts/b" aria-current={key === 'b' ? 'page' : undefined}>02 Cinematic</Link><Link to="/__concepts/c" aria-current={key === 'c' ? 'page' : undefined}>03 Contemporary</Link><span>{info.title}</span></div>
      <ConceptNav theme={key} />
      <main>
        {key === 'a' ? <ConceptA /> : key === 'b' ? <ConceptB /> : <ConceptC />}
      </main>
      <ConceptFooter theme={key} />
    </div>
  );
}
