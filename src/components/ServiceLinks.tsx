import { Link } from 'react-router-dom';
import { services } from '../data/services';

export default function ServiceLinks() {
  return (
    <nav className="service-links page-shell" aria-label="Photography services">
      {services.map((service) => (
        <Link className="editorial-link" key={service.path} to={service.path}>
          {service.label} ↗
        </Link>
      ))}
      <Link className="editorial-link" to="/packages">
        Packages ↗
      </Link>
    </nav>
  );
}
