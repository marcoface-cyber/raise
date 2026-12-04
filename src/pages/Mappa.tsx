import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  caricaBagni,
  caricaNasoni,
  distanza,
  etichetta,
  etichettaBagno,
  formatDist,
  linkIndicazioni,
  minutiAPiedi,
  useDati,
  useMappaPos,
  type Punto,
} from '../geo';
import NavBar from '../NavBar';
import RaiseMap from '../RaiseMap';
import { Screen } from '../ui';
import { AvvisoPosizione, LocateButton } from './mapParts';
import { InfoBagno } from './Bagni';

export default function Mappa() {
  const nav = useNavigate();
  const pos = useMappaPos();
  const [nasoni, errN] = useDati(caricaNasoni);
  const [bagni, errB] = useDati(caricaBagni);
  const [sel, setSel] = useState<string | null>(null);
  const [vediN, setVediN] = useState(true);
  const [vediB, setVediB] = useState(true);

  const punti = useMemo<Punto[]>(
    () => [
      ...(vediN ? nasoni.map((n): Punto => ({ key: `N${n.id}`, kind: 'nasone', lat: n.lat, lng: n.lng })) : []),
      ...(vediB ? bagni.map((b): Punto => ({ key: `B${b.id}`, kind: 'bagno', lat: b.lat, lng: b.lng })) : []),
    ],
    [nasoni, bagni, vediN, vediB],
  );

  const nasone = sel?.startsWith('N') ? nasoni.find((n) => `N${n.id}` === sel) : undefined;
  const bagno = sel?.startsWith('B') ? bagni.find((b) => `B${b.id}` === sel) : undefined;
  const scelto = nasone ?? bagno;
  const dist = scelto ? distanza(pos.rif, scelto) : 0;

  return (
    <Screen className="mappage tabpage fullmap">
      <h1 className="title small-title">Mappa</h1>

      <div className="chips">
        <button className={`chip ${vediN ? 'on' : ''}`} onClick={() => { setVediN(!vediN); setSel(null); }}>
          <i className="dot nasoni" /> Nasoni
        </button>
        <button className={`chip ${vediB ? 'on' : ''}`} onClick={() => { setVediB(!vediB); setSel(null); }}>
          <i className="dot bagni" /> Bagni
        </button>
      </div>

      <div className="map-panel grow">
        <RaiseMap punti={punti} utente={pos.utente} centro={pos.centro} ricentra={pos.ricentra} selezionato={sel} onSeleziona={setSel} />
        <LocateButton onClick={pos.vaiAMe} />

        {scelto && (
          <div className="map-card">
            <div className="map-card-top">
              <div>
                <strong>{nasone ? etichetta(nasone) : etichettaBagno(bagno!)}</strong>
                <small>
                  {formatDist(dist)} {pos.utente ? 'da te' : 'dal centro'} · {minutiAPiedi(dist)} min a piedi
                </small>
              </div>
              <a className="go-pill light" href={linkIndicazioni(scelto)} target="_blank" rel="noreferrer">
                Indicazioni
              </a>
            </div>
            {bagno && <InfoBagno b={bagno} />}
            <button className="scan-link" onClick={() => nav('/scansiona')}>
              {bagno ? 'Sblocca la porta con il QR →' : 'Attiva il getto con il QR →'}
            </button>
          </div>
        )}
      </div>

      <AvvisoPosizione posizione={pos.posizione} onRiprova={pos.riprova} />
      {(errN || errB) && <p className="error">{errN || errB}</p>}

      <NavBar />
    </Screen>
  );
}
