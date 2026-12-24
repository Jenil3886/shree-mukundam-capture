import { Link } from 'react-router-dom';
import Photo from '../components/Photo';
import { storyCoverId } from '../data/photoPlacements';
import { stories } from '../data/portfolio';
import { services, type Service } from '../data/services';

const copy = {
  Wedding: {
    intro:
      'A wedding has more than one pace. There’s a rush of hands at the haldi and a quiet wait by the window before the baraat. We photograph both, with time set aside for the family portraits you want to keep.',
    heading: 'From the first gathering to the pheras',
    planning:
      'Start with the order of the rituals, the venues and the people you want in each group. If preparations overlap in two homes, flag that early. It changes how we plan the team and when we need to move between locations.',
    focus: 'Cinematic wedding films',
    detail:
      'Tell us which voices and sounds you want to remember. A blessing from a parent or a song your family sings can be as important as the entrance. Share the ceremony schedule so we can discuss film coverage alongside stills.',
    questions: [
      [
        'What should we include in a quote request?',
        'List each function with its date, approximate start and finish, and neighbourhood. Mention which events need film as well as photography. Ask for the team, edits, delivery dates and any travel costs in writing.',
      ],
      [
        'When should we gather everyone for portraits?',
        'Pick a moment when both families will be in one place, before guests start leaving for the next venue. A short list and a relative who knows both sides can save a lot of searching.',
      ],
    ],
  },
  Portrait: {
    intro:
      'A portrait can start with a walk. We look for a stretch of soft light, a place to pause and a background that lets your expression come through. Browse the Ahmedabad session below for an example of how one setting can change across a sequence.',
    heading: 'Choosing the light and setting',
    planning:
      'For a Surat session, tell us where you feel at ease and how you plan to use the photographs. A close profile portrait and a wide print for your home call for different framing. Send a photo of the location at the time you have in mind if you’re unsure about shade.',
    focus: 'Pre-wedding and engagement portraits',
    detail:
      'Choose a place that means something to you both. A familiar route gives you something to do together while we move between wider views and closer portraits. For a ring ceremony, let us know whether you also want the exchange and family groups covered.',
    questions: [
      [
        'What should we wear?',
        'Bring clothes you can sit and walk in. Look at the outfits together in daylight, especially against the colours of your chosen setting. Mention any changes so we can plan a private place and enough time.',
      ],
      [
        'Do we need permission for a location?',
        'Check opening times and photography rules with the property manager before settling on a date. If access depends on weather, choose a sheltered alternative with daylight too.',
      ],
    ],
  },
};

export default function ServicePage({ service }: { service: Service }) {
  const { category, label, featured } = service;
  const content = copy[category];
  const related = stories.filter(
    (item) => item.category === category && item.slug !== featured,
  );
  const other = services.find((item) => item.category !== category)!;
  const enquiry = '/enquiry?category=' + category;
  return (
    <main id="main-content" tabIndex={-1} className="service-page">
      <header className="page-shell service-lead">
        <div>
          <p className="editorial-overline">Shree Capture · Gujarat</p>
          <h1 className="editorial-title">
            {label} <em>in Surat</em>
          </h1>
          <p>{content.intro}</p>
          <Link className="primary-action" to={enquiry}>
            Enquire about {label.toLowerCase()}
          </Link>
        </div>
        <figure>
          <Link to={'/story/' + featured}>
            <Photo
              id={storyCoverId(featured)}
              editor={false}
              priority
              sizes="(max-width: 767px) 90vw, 48vw"
            />
          </Link>
          <figcaption>
            <Link className="text-action" to={'/story/' + featured}>
              {stories.find((item) => item.slug === featured)!.title} ↗
            </Link>
          </figcaption>
        </figure>
      </header>
      <section className="about-story service-details">
        <div>
          <p className="editorial-overline">Planning your shoot</p>
          <h2>{content.heading}</h2>
        </div>
        <div>
          <p>{content.planning}</p>
          <h3>{content.focus}</h3>
          <p>{content.detail}</p>
          {content.questions.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
          <Link className="editorial-link" to="/packages">
            Explore photography packages ↗
          </Link>
        </div>
      </section>
      <nav
        className="page-shell service-links"
        aria-label="Related photographs and services"
      >
        {related.map((item) => (
          <Link
            key={item.slug}
            className="text-action"
            to={'/story/' + item.slug}
          >
            {item.title}
          </Link>
        ))}
        <Link className="text-action" to={other.path}>
          {other.label}
        </Link>
        <Link className="text-action" to={enquiry}>
          Ask about available dates ↗
        </Link>
      </nav>
    </main>
  );
}
