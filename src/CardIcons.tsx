// Illustrazioni delle card della home: icone a linea, tratto crema, stesso spessore.

const P = {
  fill: 'none',
  stroke: '#fff5e2',
  strokeWidth: 3.2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

export function RifiutiIcon() {
  return (
    <svg viewBox="0 0 96 96" {...P}>
      {/* coperchio */}
      <path d="M20 30h48" />
      <path d="M36 30v-5a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v5" />
      {/* corpo con nervature */}
      <path d="M25 30l4 48a4 4 0 0 0 4 3.6h22a4 4 0 0 0 4-3.6l4-48" />
      <path d="M37 42v28M44 42v28M51 42v28" />
      {/* segnale "smart" */}
      <path d="M70 22a10 10 0 0 1 8 8" />
      <path d="M70 13a19 19 0 0 1 17 17" />
    </svg>
  );
}

export function NasoniIcon() {
  return (
    <svg viewBox="0 0 96 96" {...P}>
      {/* colonna del nasone */}
      <path d="M30 82V30a10 10 0 0 1 20 0v52" />
      <path d="M24 82h32" />
      <path d="M36 44h8" />
      {/* il "naso" */}
      <path d="M50 38h10a6 6 0 0 1 6 6v4" />
      {/* acqua */}
      <path d="M66 56c-3 4.5-4.5 7.5-4.5 9.8a4.5 4.5 0 0 0 9 0c0-2.3-1.5-5.3-4.5-9.8z" />
      <path d="M58 82h16" />
    </svg>
  );
}

export function MobilitaIcon() {
  return (
    <svg viewBox="0 0 96 96" {...P}>
      {/* autobus visto di fronte */}
      <rect x="24" y="14" width="48" height="58" rx="10" />
      <path d="M24 48h48" />
      <path d="M34 24h28" />
      <path d="M19 30v10M77 30v10" />
      <circle cx="35" cy="60" r="3.2" />
      <circle cx="61" cy="60" r="3.2" />
      <path d="M44 60h8" />
      <path d="M32 72v8M64 72v8" />
    </svg>
  );
}

export function BagniIcon() {
  return (
    <svg viewBox="0 0 96 96" {...P}>
      {/* WC visto di lato */}
      <rect x="26" y="14" width="18" height="30" rx="4" />
      <path d="M22 48h52" />
      <path d="M26 48v2a20 20 0 0 0 20 20h6a20 20 0 0 0 20-20v-2" />
      <path d="M40 69l-4 13h28l-4-13" />
    </svg>
  );
}
