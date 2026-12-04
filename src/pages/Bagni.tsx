import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  caricaBagni,
  etichettaBagno,
  formatDist,
  linkIndicazioni,
  minutiAPiedi,
  qrBagno,
  useDati,
  useMappaPos,
  useOrdinati,
  type Bagno,
  type Punto,
} from '../geo';
import RaiseMap from '../RaiseMap';
import { BackButton, Screen } from '../ui';
import { BagniIcon } from '../CardIcons';
import { AvvisoPosizione, Badge, LocateButton, QrModal } from './mapParts';

export function InfoBagno({ b }: { b: Bagno }) {
  return (
    <div className="badges">
      {b.aPagamento === false && <Badge tono="ok">Gratis</Badge>}
      {b.aPagamento === true && <Badge tono="warn">A pagamento</Badge>}
      {b.accessibile === 'yes' && <Badge tono="ok">♿ Accessibile</Badge>}
      {b.accessibile === 'limited' && <Badge>♿ Accesso limitato</Badge>}
      {b.orari && <Badge>{b.orari === '24/7' ? 'Aperto 24h' : b.orari}</Badge>}
    </div>
  );
}

export default function Bagni() {
  const nav = useNavigate();
  const pos = useMappaPos();
  const [bagni, errore] = useDati(caricaBagni);
  const ordinati = useOrdinati(bagni, pos.rif);
  const [sel, setSel] = useState<string | null>(null);
  const [qr, setQr] = useState(false);
  const punti = useMemo<Punto[]>(() => bagni.map((b) => ({ key: `B${b.id}`, kind: 'bagno', lat: b.lat, lng: b.lng })), [bagni]);

  const vicini = ordinati.slice(0, 10);
  const scelto = sel ? ordinati.find((b) => `B${b.id}` === sel) : undefined;
  if (scelto && !vicini.includes(scelto)) vicini.unshift(scelto);

  return (
    <Screen className="mappage">
      <BackButton to="/home" />
      <h1 className="title small-title">Bagni pubblici</h1>

      <div className="map-panel">
        <RaiseMap punti={punti} utente={pos.utente} centro={pos.centro} ricentra={pos.ricentra} selezionato={sel} onSeleziona={setSel} />
        <LocateButton onClick={pos.vaiAMe} />
        {bagni.length > 0 && <span className="map-count">{bagni.length} bagni</span>}
      </div>

      <AvvisoPosizione posizione={pos.posizione} onRiprova={pos.riprova} />
      {errore && <p className="error">{errore}</p>}

      <h2 className="section-title">{pos.utente ? 'Più vicini a te' : 'Più vicini al centro'}</h2>

      <ul className="near-list">
        {bagni.length === 0 && !errore && <li className="near loading">Carico i bagni…</li>}
        {vicini.map((b) => {
          const on = sel === `B${b.id}`;
          return (
            <li key={b.id} className={`near bagno ${on ? 'on' : ''}`} onClick={() => setSel(`B${b.id}`)}>
              <div className="near-row">
                <span className="near-ico">
                  <BagniIcon />
                </span>
                <span className="near-txt">
                  <strong>{etichettaBagno(b)}</strong>
                  <small>
                    {formatDist(b.dist)} · {minutiAPiedi(b.dist)} min a piedi
                  </small>
                </span>
                <a className="go-pill" href={linkIndicazioni(b)} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
                  Vai
                </a>
              </div>
              {on && (
                <div className="near-more">
                  <InfoBagno b={b} />
                  <p>Arrivato al bagno, inquadra il QR sulla porta per sbloccarla.</p>
                  <div className="near-actions">
                    <button className="pill small" onClick={() => nav('/scansiona')}>
                      Sblocca con QR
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

      {qr && scelto && <QrModal titolo={etichettaBagno(scelto)} testo={qrBagno(scelto)} codice={scelto.codice} onClose={() => setQr(false)} />}
    </Screen>
  );
}
