import { NavLink } from 'react-router-dom';

const C = '#fff5e2';

const icons = {
  home: (
    <svg viewBox="0 0 24 24" fill={C}>
      <path d="M12 3 2 11.5h3V21h5.5v-6h3v6H19v-9.5h3z" />
    </svg>
  ),
  map: (
    <svg viewBox="0 0 24 24" fill="none" stroke={C} strokeWidth="2.2" strokeLinejoin="round">
      <path d="M9 4 3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5z" />
      <path d="M9 4v13.5M15 6.5V20" />
    </svg>
  ),
  scan: (
    <svg viewBox="0 0 24 24" fill="none" stroke={C} strokeWidth="2.2" strokeLinecap="round">
      <path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" />
      <rect x="8" y="8" width="3" height="3" fill={C} stroke="none" />
      <rect x="13" y="8" width="3" height="3" fill={C} stroke="none" />
      <rect x="8" y="13" width="3" height="3" fill={C} stroke="none" />
      <path d="M13.5 13.5h2.5v2.5" />
    </svg>
  ),
  ticket: (
    <svg viewBox="0 0 24 24" fill={C}>
      <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5V9a3 3 0 0 0 0 6v2.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5V15a3 3 0 0 0 0-6z" />
      <path d="M14.5 6.5v2M14.5 11v2M14.5 15.5v2" stroke="#1a8a87" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  ),
  user: (
    <svg viewBox="0 0 24 24" fill={C}>
      <circle cx="12" cy="8" r="4.2" />
      <path d="M3.5 20.5c.8-4.2 4.2-6.8 8.5-6.8s7.7 2.6 8.5 6.8z" />
    </svg>
  ),
};

const TABS = [
  { to: '/home', label: 'Home', icon: icons.home },
  { to: '/mappa', label: 'Mappa', icon: icons.map },
  { to: '/scansiona', label: 'Scansiona', icon: icons.scan, center: true },
  { to: '/biglietti', label: 'Biglietti', icon: icons.ticket },
  { to: '/profilo', label: 'Profilo', icon: icons.user },
];

export default function NavBar() {
  return (
    <nav className="navbar" aria-label="Funzioni">
      <div className="navbar-inner">
        {TABS.map((t) =>
          t.center ? (
            <NavLink key={t.to} to={t.to} className={({ isActive }) => `scan ${isActive ? 'active' : ''}`} aria-label={t.label}>
              <span className="scan-btn">{t.icon}</span>
            </NavLink>
          ) : (
            <NavLink key={t.to} to={t.to} className={({ isActive }) => `tab ${isActive ? 'active' : ''}`}>
              {t.icon}
              <span>{t.label}</span>
            </NavLink>
          ),
        )}
      </div>
    </nav>
  );
}
