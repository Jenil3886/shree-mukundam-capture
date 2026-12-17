import { Link } from 'react-router-dom';
import Photo from '../components/Photo';
import { storyCoverId } from '../data/photoPlacements';

export default function NotFound({ story = false }: { story?: boolean }) {
  return (
    <main id="main-content" tabIndex={-1} className="missing-page flex-1">
      <div className="missing-photo">
        <Photo id={storyCoverId('salt-flats-kutch')} editor={false} priority />
      </div>
      <div className="missing-copy">
        <p className="kicker">404</p>
        <h1 className="editorial-title">
          {story ? 'Story not found' : 'Page not found'}
        </h1>
        <p>The page you’re looking for may have moved or no longer exists.</p>
        <Link className="primary-action" to={story ? '/work' : '/'}>
          {story ? 'Back to Our Work' : 'Back to home'}{' '}
          <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </main>
  );
}
