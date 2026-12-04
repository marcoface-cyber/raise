import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  caricaBagni,
  caricaCassonetti,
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
import { coloreLivello, livello, materiali } from '../rifiuti';

export default function Mappa() {
  const nav = useNavigate();
  const pos = useMappaPos();
  const [nasoni, errN] = useDati(caricaNasoni);
  const [bagni, errB] = useDati(caricaBagni);
  const [vediR, setVediR] = useState(false);
  const [cass] = useDati(caricaCassonetti, vediR);
  const [sel, setSel] = useState<string | null>(null);
  const [vediN, setVediN] = useState(true);
  const [vediB, setVediB] = useState(true);

  const punti = useMemo<Punto[]>(
    () => [
      ...(vediN ? nasoni.map((n): Punto => ({ key: `N${n.id}`, kind: 'nasone', lat: n.lat, lng: n.lng })) : []),
      ...(vediB ? bagni.map((b): Punto => ({ key: `B${b.id}`, kind: 'bagno', lat: b.lat, lng: b.lng })) : []),
      ...(vediR
        ? cass.map((c): Punto => ({ key: `C${c.id}`, kind: c.centro ? 'centro' : 'cassonetto', lat: c.lat, lng: c.lng, colore: c.centro ? undefined : coloreLivello(livello(c.id)) }))
        : []),
    ],
    [nasoni, bagni, cass, vediN, vediB, vediR],
  );

  const nasone = sel?.startsWith('N') ? nasoni.find((n) => `N${n.id}` === sel) : undefined;
  const bagno = sel?.startsWith('B') ? bagni.find((b) => `B${b.id}` === sel) : undefined;
  const cassonetto = sel?.startsWith('C') ? cass.find((c) => `C${c.id}` === sel) : undefined;
  const scelto = nasone ?? bagno ?? cassonetto;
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
        <button className={`chip ${vediR ? 'on' : ''}`} onClick={() => { setVediR(!vediR); setSel(null); }}>
          <i className="dot rifiuti" /> Rifiuti
        </button>
      </div>

      <div className="map-panel grow">
        <RaiseMap punti={punti} utente={pos.utente} centro={pos.centro} ricentra={pos.ricentra} selezionato={sel} onSeleziona={setSel} />
        <LocateButton onClick={pos.vaiAMe} />

        {scelto && (
          <div className="map-card">
            <div className="map-card-top">
              <div>
                <strong>
                  {nasone
                    ? etichetta(nasone)
                    : bagno
                      ? etichettaBagno(bagno)
                      : cassonetto!.centro
                        ? cassonetto!.nome || 'Centro di raccolta'
                        : `Cassonetto · pieno al ${livello(cassonetto!.id)}%`}
                </strong>
                <small>
                  {formatDist(dist)} {pos.utente ? 'da te' : 'dal centro'} · {minutiAPiedi(dist)} min a piedi
                </small>
              </div>
              <a className="go-pill light" href={linkIndicazioni(scelto)} target="_blank" rel="noreferrer">
                Indicazioni
              </a>
            </div>
            {bagno && <InfoBagno b={bagno} />}
            {cassonetto && materiali(cassonetto.materiali).length > 0 && <small>{materiali(cassonetto.materiali).join(' · ')}</small>}
            {cassonetto ? (
              <button className="scan-link" onClick={() => nav('/rifiuti')}>
                Segnala un problema →
              </button>
            ) : (
              <button className="scan-link" onClick={() => nav('/scansiona')}>
                {bagno ? 'Sblocca la porta con il QR →' : 'Attiva il getto con il QR →'}
              </button>
            )}
          </div>
        )}
      </div>

      <AvvisoPosizione posizione={pos.posizione} onRiprova={pos.riprova} />
      {(errN || errB) && <p className="error">{errN || errB}</p>}

      <NavBar />
    </Screen>
  );
}
