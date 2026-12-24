import { AboutEditorial } from '../components/AboutEditorial';
import { getAboutStory } from '../data/aboutStory';
import { Link } from 'react-router-dom';
import Photo from '../components/Photo';
import { studioContacts, formatPhone, studioEmail, studioInstagram } from '../data/contacts';

export default function About() {
  const { visible } = getAboutStory();
  if (visible) return <AboutEditorial />;
  return (
    <main id="main-content" tabIndex={-1} className="about-page">
      <section className="about-opening">
        <div className="about-opening-image"><Photo id="home:hero" editor={false} priority sizes="(max-width: 767px) 100vw, 65vw" /></div>
        <div className="about-opening-title"><p className="editorial-overline">A little about us</p><h1>Made with a sense of <em>wonder.</em></h1></div>
      </section>
      <section className="about-story">
        <div><p className="editorial-overline">Shree Capture</p><h2>People, places, and the moments in between.</h2></div>
        <div><p>We photograph weddings, portraits, and travel. Our approach is to make space for a day to unfold naturally, and to notice the gestures and connections that give each story its own character.</p><p>Three brothers founded Shree Capture to bring photography and cinematography together. We serve couples and families in Surat, Gujarat. Our wedding stories include celebrations in Surat and Udaipur, and our portrait galleries include sessions in Ahmedabad.</p><Link className="editorial-link" to="/work">See the photographs <span aria-hidden="true">↗</span></Link><span className="signature-word">Shree Capture</span></div>
      </section>
      <section className="about-people"><div className="about-people-copy"><p className="editorial-overline">Get in touch</p><h2>Good stories begin with a <em>conversation.</em></h2><p>Tell us what you’re planning and we’ll be glad to hear about it.</p><Link className="editorial-link" to="/enquiry">Send an enquiry <span aria-hidden="true">↗</span></Link></div><address>{studioContacts.map(contact=><a key={contact.id} href={`tel:+${contact.phone}`}><span>{contact.name}</span><span>{formatPhone(contact.phone)}</span></a>)}<a href={`mailto:${studioEmail}`}>{studioEmail}</a><a href={studioInstagram.url} target="_blank" rel="noreferrer">{studioInstagram.label}</a></address></section>
    </main>
  );
}
