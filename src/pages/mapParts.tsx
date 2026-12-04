import type { Posizione } from '../geo';

export function LocateButton({ onClick }: { onClick: () => void }) {
  return (
    <button className="locate" onClick={onClick} aria-label="Vai alla mia posizione">
      <svg viewBox="0 0 24 24" fill="none" stroke="#fff5e2" strokeWidth="2" strokeLinecap="round">
        <circle cx="12" cy="12" r="6.5" />
        <circle cx="12" cy="12" r="2.2" fill="#fff5e2" stroke="none" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
      </svg>
    </button>
  );
}

export function AvvisoPosizione({ posizione, onRiprova }: { posizione: Posizione; onRiprova: () => void }) {
  if (posizione.stato === 'ok' && !posizione.fuoriRoma) return null;
  let testo = 'Cerco la tua posizione…';
  if (posizione.stato === 'negata') testo = 'Posizione non consentita: ti mostro il centro di Roma.';
  if (posizione.stato === 'errore') testo = 'Posizione non disponibile: ti mostro il centro di Roma.';
  if (posizione.stato === 'ok' && posizione.fuoriRoma) testo = 'Sei fuori Roma: ti mostro il centro della città.';
  return (
    <div className="notice">
      <span>{testo}</span>
      {(posizione.stato === 'negata' || posizione.stato === 'errore') && (
        <button onClick={onRiprova}>Riprova</button>
      )}
    </div>
  );
}
