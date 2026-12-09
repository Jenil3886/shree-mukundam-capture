import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export default function ButtonLink({
  to,
  children,
}: {
  to: string;
  children: ReactNode;
}) {
  return (
    <Link to={to} className="primary-action">
      {children}
    </Link>
  );
}
