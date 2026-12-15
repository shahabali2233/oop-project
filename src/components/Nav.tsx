import { NavLink, Link } from 'react-router-dom';

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/workbench', label: 'Workbench', end: false },
  { to: '/results', label: 'Results', end: false },
  { to: '/library', label: 'Library', end: false },
];

export default function Nav() {
  return (
    <header className="nav">
      <div className="wrap nav-inner">
        <Link to="/" className="brand" aria-label="Helix Lab home">
          <svg className="brand-mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <path d="M9 3c0 8 14 10 14 13S9 21 9 29" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M23 3c0 8-14 10-14 13s14 5 14 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
            <path d="M11 9h10M11 16h10M11 23h10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.8" />
          </svg>
          <span className="brand-text">
            Helix Lab
            <small>Sequence intelligence</small>
          </span>
        </Link>

        <nav className="nav-links" aria-label="Primary">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <Link to="/workbench" className="btn btn--primary btn--mono nav-cta">
          Run analysis
        </Link>
      </div>
    </header>
  );
}
