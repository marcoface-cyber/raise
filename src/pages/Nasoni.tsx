import { useState } from 'react';
import { etichetta, formatDist, linkIndicazioni, minutiAPiedi } from '../geo';
import RaiseMap from '../RaiseMap';
import { useNasoni } from '../useNasoni';
import { BackButton, Screen } from '../ui';
import { NasoniIcon } from '../CardIcons';
import { AvvisoPosizione, LocateButton } from './mapParts';

export default function Nasoni() {
  const d = useNasoni();
  const [sel, setSel] = useState<number | null>(null);
  const vicini = d.ordinati.slice(0, 10);

  return (
    <Screen className="mappage">
      <BackButton to="/home" />
      <h1 className="title small-title">Nasoni</h1>

      <div className="map-panel">
        <RaiseMap
          punti={d.nasoni}
          utente={d.utente}
          centro={d.centro}
          ricentra={d.ricentra}
          selezionato={sel}
          onSeleziona={setSel}
        />
        <LocateButton onClick={d.vaiAMe} />
        {d.nasoni.length > 0 && <span className="map-count">{d.nasoni.length.toLocaleString('it-IT')} nasoni</span>}
      </div>

      <AvvisoPosizione posizione={d.posizione} onRiprova={d.riprova} />
      {d.errore && <p className="error">{d.errore}</p>}

      <h2 className="section-title">{d.utente ? 'Più vicini a te' : 'Più vicini al centro'}</h2>

      <ul className="near-list">
        {d.nasoni.length === 0 && !d.errore && <li className="near loading">Carico i nasoni…</li>}
        {vicini.map((n) => (
          <li key={n.id} className={`near ${sel === n.id ? 'on' : ''}`} onClick={() => setSel(n.id)}>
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
          </li>
        ))}
      </ul>
      <p className="credits">Dati: contributori di OpenStreetMap</p>
    </Screen>
  );
}
