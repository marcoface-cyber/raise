import { useState } from 'react';
import { etichetta, formatDist, linkIndicazioni, minutiAPiedi } from '../geo';
import NavBar from '../NavBar';
import RaiseMap from '../RaiseMap';
import { useNasoni } from '../useNasoni';
import { Screen, useToast } from '../ui';
import { AvvisoPosizione, LocateButton } from './mapParts';

export default function Mappa() {
  const d = useNasoni();
  const [sel, setSel] = useState<number | null>(null);
  const [mostraNasoni, setMostraNasoni] = useState(true);
  const [toast, showToast] = useToast();
  const scelto = sel != null ? d.ordinati.find((n) => n.id === sel) : undefined;

  return (
    <Screen className="mappage tabpage fullmap">
      <h1 className="title small-title">Mappa</h1>

      <div className="chips">
        <button className={`chip ${mostraNasoni ? 'on' : ''}`} onClick={() => { setMostraNasoni(!mostraNasoni); setSel(null); }}>
          <i className="dot nasoni" /> Nasoni
        </button>
        <button className="chip off" onClick={() => showToast('I bagni pubblici arrivano nella prossima fase.')}>
          <i className="dot bagni" /> Bagni <em>presto</em>
        </button>
      </div>

      <div className="map-panel grow">
        <RaiseMap
          punti={mostraNasoni ? d.nasoni : []}
          utente={d.utente}
          centro={d.centro}
          ricentra={d.ricentra}
          selezionato={sel}
          onSeleziona={setSel}
        />
        <LocateButton onClick={d.vaiAMe} />

        {scelto && (
          <div className="map-card">
            <div>
              <strong>{etichetta(scelto)}</strong>
              <small>
                {formatDist(scelto.dist)} {d.utente ? 'da te' : 'dal centro'} · {minutiAPiedi(scelto.dist)} min a piedi
              </small>
            </div>
            <a className="go-pill" href={linkIndicazioni(scelto)} target="_blank" rel="noreferrer">
              Indicazioni
            </a>
          </div>
        )}
      </div>

      <AvvisoPosizione posizione={d.posizione} onRiprova={d.riprova} />
      {d.errore && <p className="error">{d.errore}</p>}

      <NavBar />
      {toast}
    </Screen>
  );
}
