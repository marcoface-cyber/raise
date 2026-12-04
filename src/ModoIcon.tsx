import type { Modo } from './viaggi';

const S = { fill: 'none', stroke: '#fff5e2', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

export default function ModoIcon({ modo }: { modo: Modo }) {
  switch (modo) {
    case 'piedi':
      return (
        <svg viewBox="0 0 24 24" {...S}>
          <circle cx="13" cy="4" r="1.8" fill="#fff5e2" stroke="none" />
          <path d="M9 21l2.5-6.5M15 21l-2-5-1.5-3 .8-4.2L9 10v3.5M12.3 7.8l2.7 3.2h3" />
        </svg>
      );
    case 'bus':
      return (
        <svg viewBox="0 0 24 24" {...S}>
          <rect x="5" y="3" width="14" height="15" rx="3" />
          <path d="M5 11h14M8 6.5h8" />
          <circle cx="8.5" cy="14.5" r=".9" fill="#fff5e2" />
          <circle cx="15.5" cy="14.5" r=".9" fill="#fff5e2" />
          <path d="M8 18v2.5M16 18v2.5" />
        </svg>
      );
    case 'metro':
      return (
        <svg viewBox="0 0 24 24" {...S}>
          <circle cx="12" cy="12" r="9" />
          <path d="M7.5 16V8.5l4.5 5 4.5-5V16" />
        </svg>
      );
    case 'tram':
      return (
        <svg viewBox="0 0 24 24" {...S}>
          <path d="M9 3h6M12 3v3" />
          <rect x="6" y="6" width="12" height="12" rx="3" />
          <path d="M6 12h12" />
          <path d="M8 18l-2 3M16 18l2 3" />
        </svg>
      );
    case 'treno':
      return (
        <svg viewBox="0 0 24 24" {...S}>
          <rect x="6" y="3" width="12" height="14" rx="4" />
          <path d="M6 10h12" />
          <path d="M8 21l2-4M16 21l-2-4" />
        </svg>
      );
    case 'bici':
      return (
        <svg viewBox="0 0 24 24" {...S}>
          <circle cx="6" cy="16" r="3.5" />
          <circle cx="18" cy="16" r="3.5" />
          <path d="M6 16l3.5-7h6L18 16M9.5 9 12 16h2.5M14 6h2.5" />
        </svg>
      );
    case 'taxi':
      return (
        <svg viewBox="0 0 24 24" {...S}>
          <path d="M10 4h4l.8 2.5" />
          <path d="M4 16v-3.5L6.5 7h11l2.5 5.5V16z" />
          <path d="M4 12.5h16" />
          <path d="M6.5 16v2.5M17.5 16v2.5" />
        </svg>
      );
  }
}
