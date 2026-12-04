import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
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
      {(posizione.stato === 'negata' || posizione.stato === 'errore') && <button onClick={onRiprova}>Riprova</button>}
    </div>
  );
}

/** Finestra con il QR "della porta" da inquadrare con un altro telefono (per la presentazione). */
export function QrModal({ testo, codice, titolo, onClose }: { testo: string; codice: string; titolo: string; onClose: () => void }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    QRCode.toDataURL(testo, { width: 520, margin: 1, color: { dark: '#000000', light: '#fff5e2' } }).then(setSrc);
  }, [testo]);
  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <p className="modal-kicker">QR di prova</p>
        <h3>{titolo}</h3>
        {src && <img src={src} alt={`Codice QR ${codice}`} />}
        <p className="modal-code">
          Codice: <strong>{codice}</strong>
        </p>
        <p className="modal-note">
          Nella realtà questo QR sarebbe attaccato sulla porta. Inquadralo con un altro telefono dalla tab Scansiona.
        </p>
        <button className="btn wide" onClick={onClose}>
          Chiudi
        </button>
      </div>
    </div>
  );
}

export function Badge({ children, tono }: { children: React.ReactNode; tono?: 'ok' | 'warn' }) {
  return <span className={`badge2 ${tono ?? ''}`}>{children}</span>;
}
