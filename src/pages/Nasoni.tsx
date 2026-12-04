import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  caricaNasoni,
  codiceNasone,
  etichetta,
  formatDist,
  linkIndicazioni,
  minutiAPiedi,
  qrNasone,
  useDati,
  useMappaPos,
  useOrdinati,
  type Punto,
} from '../geo';
import RaiseMap from '../RaiseMap';
import { BackButton, Screen } from '../ui';
import { NasoniIcon } from '../CardIcons';
import { AvvisoPosizione, LocateButton, QrModal } from './mapParts';

export default function Nasoni() {
  const nav = useNavigate();
  const pos = useMappaPos();
  const [nasoni, errore] = useDati(caricaNasoni);
  const ordinati = useOrdinati(nasoni, pos.rif);
  const [sel, setSel] = useState<string | null>(null);
  const [qr, setQr] = useState(false);
  const punti = useMemo<Punto[]>(() => nasoni.map((n) => ({ key: `N${n.id}`, kind: 'nasone', lat: n.lat, lng: n.lng })), [nasoni]);

  // i 10 più vicini, più quello scelto sulla mappa se è lontano
  const vicini = ordinati.slice(0, 10);
  const scelto = sel ? ordinati.find((n) => `N${n.id}` === sel) : undefined;
  if (scelto && !vicini.includes(scelto)) vicini.unshift(scelto);

  return (
    <Screen className="mappage">
      <BackButton to="/home" />
      <h1 className="title small-title">Nasoni</h1>

      <div className="map-panel">
        <RaiseMap punti={punti} utente={pos.utente} centro={pos.centro} ricentra={pos.ricentra} selezionato={sel} onSeleziona={setSel} />
        <LocateButton onClick={pos.vaiAMe} />
        {nasoni.length > 0 && <span className="map-count">{nasoni.length.toLocaleString('it-IT')} nasoni</span>}
      </div>

      <AvvisoPosizione posizione={pos.posizione} onRiprova={pos.riprova} />
      {errore && <p className="error">{errore}</p>}

      <h2 className="section-title">{pos.utente ? 'Più vicini a te' : 'Più vicini al centro'}</h2>

      <ul className="near-list">
        {nasoni.length === 0 && !errore && <li className="near loading">Carico i nasoni…</li>}
        {vicini.map((n) => {
          const on = sel === `N${n.id}`;
          return (
            <li key={n.id} className={`near ${on ? 'on' : ''}`} onClick={() => setSel(`N${n.id}`)}>
              <div className="near-row">
                <span className="near-ico">
                  <NasoniIcon />
                </span>
                <span className="near-txt">
                  <strong>{etichetta(n)}</strong>
                  <small>
                    {formatDist(n.dist)} · {minutiAPiedi(n.dist)} min a piedi
                  </small>
                </span>
                <a className="go-pill" href={linkIndicazioni(n)} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
                  Vai
                </a>
              </div>
              {on && (
                <div className="near-more">
                  <p>Attiva il getto con il QR sul nasone: resta aperto 10 secondi, così non si spreca acqua.</p>
                  <div className="near-actions">
                    <button className="pill small" onClick={() => nav('/scansiona')}>
                      Attiva con QR
                    </button>
                    <button className="ghost" onClick={(e) => { e.stopPropagation(); setQr(true); }}>
                      QR di prova
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <p className="credits">Dati: contributori di OpenStreetMap</p>

      {qr && scelto && <QrModal titolo={etichetta(scelto)} testo={qrNasone(scelto)} codice={codiceNasone(scelto)} onClose={() => setQr(false)} />}
    </Screen>
  );
}
