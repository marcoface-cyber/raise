import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { fotoSegnalazione, segnala, segnalazioniRecenti, type Segnalazione } from '../auth';
import { caricaCassonetti, formatDist, linkIndicazioni, useDati, useMappaPos, useOrdinati, type LatLng, type Punto } from '../geo';
import RaiseMap from '../RaiseMap';
import { BackButton, Screen } from '../ui';
import { BIDONI, coloreLivello, cercaRifiuto, livello, materiali, TIPI_SEGNALAZIONE, type BidoneId } from '../rifiuti';
import { AvvisoPosizione, LocateButton } from './mapParts';

type Tab = 'guida' | 'mappa' | 'segnala';

export default function Rifiuti() {
  const [tab, setTab] = useState<Tab>('guida');
  return (
    <Screen className="mappage rifiuti">
      <BackButton to="/home" />
      <h1 className="title small-title">Rifiuti Smart</h1>
      <div className="segmented">
        {(
          [
            ['guida', 'Dove lo butto?'],
            ['mappa', 'Mappa'],
            ['segnala', 'Segnala'],
          ] as const
        ).map(([id, nome]) => (
          <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>
            {nome}
          </button>
        ))}
      </div>
      {tab === 'guida' && <Guida />}
      {tab === 'mappa' && <MappaRifiuti />}
      {tab === 'segnala' && <Segnala />}
    </Screen>
  );
}

/* ---------------- Dove lo butto? ---------------- */

function Bidone({ id, piccolo }: { id: BidoneId; piccolo?: boolean }) {
  const b = BIDONI[id];
  return (
    <span className={`bin ${piccolo ? 'small' : ''}`} style={{ background: b.colore, color: b.testo }}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 7h16M10 7V5h4v2M6 7l1 13h10l1-13" />
      </svg>
    </span>
  );
}

function Guida() {
  const [q, setQ] = useState('');
  const [aperto, setAperto] = useState<BidoneId | null>(null);
  const risultati = useMemo(() => cercaRifiuto(q), [q]);

  return (
    <>
      <div className="field search">
        <svg viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2.4" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-4-4" />
        </svg>
        <input placeholder="Es. cartone della pizza, pile, lattina…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {q.trim().length >= 2 && (
        <div className="answers">
          {risultati.length === 0 && <p className="sg-info">Non lo trovo. Nel dubbio: indifferenziato, oppure chiedi al centro di raccolta.</p>}
          {risultati.map((v) => (
            <div key={v.nome} className="answer">
              <Bidone id={v.bidone} />
              <div>
                <strong>{v.nome}</strong>
                <span className="answer-bin" style={{ color: BIDONI[v.bidone].colore === '#8c8c8c' ? '#e6e6e6' : undefined }}>
                  → {BIDONI[v.bidone].nome}
                </span>
                {v.nota && <small>{v.nota}</small>}
              </div>
            </div>
          ))}
        </div>
      )}

      <h2 className="section-title">I bidoni di Roma</h2>
      <div className="bins">
        {(Object.keys(BIDONI) as BidoneId[]).map((id) => (
          <button key={id} className={`bin-row ${aperto === id ? 'on' : ''}`} onClick={() => setAperto(aperto === id ? null : id)}>
            <Bidone id={id} piccolo />
            <span>
              <strong>{BIDONI[id].nome}</strong>
              {aperto === id && <small>{BIDONI[id].esempi}</small>}
            </span>
          </button>
        ))}
      </div>
      <p className="credits">Colori dei contenitori AMA Roma. Regole indicative: verifica sempre le indicazioni del tuo municipio.</p>
    </>
  );
}

/* ---------------- Mappa cassonetti ---------------- */

function MappaRifiuti() {
  const pos = useMappaPos();
  const [cass, errore] = useDati(caricaCassonetti);
  const [segn, setSegn] = useState<Segnalazione[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  const [ora, setOra] = useState(new Date());

  useEffect(() => {
    segnalazioniRecenti().then(setSegn, () => {});
    const t = setInterval(() => setOra(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  const conLivello = useMemo(() => cass.map((c) => ({ ...c, livello: c.centro ? 0 : livello(c.id, ora) })), [cass, ora]);
  const ordinati = useOrdinati(conLivello, pos.rif);

  const punti = useMemo<Punto[]>(
    () => [
      ...conLivello.map(
        (c): Punto => ({ key: `C${c.id}`, kind: c.centro ? 'centro' : 'cassonetto', lat: c.lat, lng: c.lng, colore: c.centro ? undefined : coloreLivello(c.livello) }),
      ),
      ...segn.filter((s) => s.stato !== 'risolta').map((s): Punto => ({ key: `S${s.id}`, kind: 'segnalazione', lat: s.lat, lng: s.lng })),
    ],
    [conLivello, segn],
  );

  const vicini = ordinati.slice(0, 8);
  const scelto = sel?.startsWith('C') ? ordinati.find((c) => `C${c.id}` === sel) : undefined;
  if (scelto && !vicini.includes(scelto)) vicini.unshift(scelto);
  const segnScelta = sel?.startsWith('S') ? segn.find((s) => `S${s.id}` === sel) : undefined;

  return (
    <>
      <div className="map-panel">
        <RaiseMap punti={punti} utente={pos.utente} centro={pos.centro} ricentra={pos.ricentra} selezionato={sel} onSeleziona={setSel} />
        <LocateButton onClick={pos.vaiAMe} />
        {segnScelta && (
          <div className="map-card">
            <div className="map-card-top">
              <div>
                <strong>{TIPI_SEGNALAZIONE.find((t) => t.id === segnScelta.tipo)?.nome}</strong>
                <small>
                  Segnalato {quando(segnScelta.creata)} · {segnScelta.stato}
                </small>
              </div>
            </div>
            {segnScelta.nota && <small>“{segnScelta.nota}”</small>}
          </div>
        )}
      </div>

      <div className="legend">
        <span><i style={{ background: '#3aa655' }} /> Vuoto</span>
        <span><i style={{ background: '#f2a630' }} /> A metà</span>
        <span><i style={{ background: '#d93b3b' }} /> Pieno</span>
        <span><i style={{ background: '#6b4bd6' }} /> Centro raccolta</span>
        <span><i className="ring-dot" /> Segnalazione</span>
      </div>

      <AvvisoPosizione posizione={pos.posizione} onRiprova={pos.riprova} />
      {errore && <p className="error">{errore}</p>}

      <h2 className="section-title">{pos.utente ? 'Cassonetti vicini a te' : 'Cassonetti vicini al centro'}</h2>
      <ul className="near-list">
        {cass.length === 0 && !errore && <li className="near loading">Carico i cassonetti…</li>}
        {vicini.map((c) => {
          const mat = materiali(c.materiali);
          return (
            <li key={c.id} className={`near ${sel === `C${c.id}` ? 'on' : ''}`} onClick={() => setSel(`C${c.id}`)}>
              <div className="near-row">
                <span className="near-ico fill" style={{ background: c.centro ? '#6b4bd6' : 'rgba(0,0,0,.25)' }}>
                  {c.centro ? (
                    <b>CR</b>
                  ) : (
                    <span className="gauge">
                      <span style={{ height: `${c.livello}%`, background: coloreLivello(c.livello) }} />
                    </span>
                  )}
                </span>
                <span className="near-txt">
                  <strong>{c.centro ? c.nome || 'Centro di raccolta' : `Cassonetto · pieno al ${c.livello}%`}</strong>
                  <small>
                    {formatDist(c.dist)}
                    {mat.length > 0 && ` · ${mat.slice(0, 3).join(', ')}`}
                  </small>
                </span>
                <a className="go-pill" href={linkIndicazioni(c)} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
                  Vai
                </a>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="credits">Posizioni: OpenStreetMap. Livello di riempimento simulato, come se i cassonetti avessero un sensore.</p>
    </>
  );
}

function quando(iso: string) {
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 1) return 'ora';
  if (min < 60) return `${min} min fa`;
  if (min < 1440) return `${Math.round(min / 60)} h fa`;
  return `${Math.round(min / 1440)} g fa`;
}

/* ---------------- Segnala ---------------- */

async function riduciFoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((ok, ko) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = ko;
      i.src = url;
    });
    const max = 720;
    const k = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * k);
    c.height = Math.round(img.height * k);
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.6);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function Segnala() {
  const pos = useMappaPos();
  const [tipo, setTipo] = useState<string>('pieno');
  const [nota, setNota] = useState('');
  const [foto, setFoto] = useState<string | null>(null);
  const [punto, setPunto] = useState<LatLng | null>(null);
  const [errore, setErrore] = useState('');
  const [invio, setInvio] = useState(false);
  const [fatto, setFatto] = useState(false);
  const [mie, setMie] = useState<Segnalazione[]>([]);
  const [vedi, setVedi] = useState<{ id: string; src: string | null } | null>(null);

  const carica = () => segnalazioniRecenti().then((l) => setMie(l.filter((s) => s.mia)), () => {});
  useEffect(() => {
    carica();
  }, []);

  const dove = punto ?? pos.centro;

  async function invia(e: FormEvent) {
    e.preventDefault();
    setErrore('');
    setInvio(true);
    try {
      await segnala({ tipo, nota, lat: dove.lat, lng: dove.lng, foto });
      setFatto(true);
      setNota('');
      setFoto(null);
      carica();
    } catch (err) {
      setErrore((err as Error).message);
    } finally {
      setInvio(false);
    }
  }

  if (fatto)
    return (
      <div className="wip-card" style={{ marginTop: 20 }}>
        <div className="done-badge small">✓</div>
        <p>Segnalazione inviata!</p>
        <p className="muted">La trovi qui sotto e sulla mappa. Grazie per aiutare a tenere pulita Roma.</p>
        <button className="btn wide" onClick={() => setFatto(false)}>
          Nuova segnalazione
        </button>
      </div>
    );

  return (
    <>
      <form className="report" onSubmit={invia}>
        <p className="report-label">Cosa vuoi segnalare?</p>
        <div className="chips wrap">
          {TIPI_SEGNALAZIONE.map((t) => (
            <button type="button" key={t.id} className={`chip ${tipo === t.id ? 'on' : ''}`} onClick={() => setTipo(t.id)}>
              {t.nome}
            </button>
          ))}
        </div>

        <p className="report-label">Dove? Sposta la mappa sul punto esatto</p>
        <div className="map-panel pick">
          <RaiseMap punti={[]} utente={pos.utente} centro={pos.centro} ricentra={pos.ricentra} selezionato={null} onSeleziona={() => {}} onMove={setPunto} />
          <span className="crosshair" />
          <LocateButton onClick={pos.vaiAMe} />
        </div>

        <p className="report-label">Foto (facoltativa)</p>
        <label className="photo-pick">
          {foto ? <img src={foto} alt="Anteprima" /> : <span>Tocca per scattare o scegliere una foto</span>}
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) setFoto(await riduciFoto(f));
            }}
          />
        </label>

        <p className="report-label">Note (facoltative)</p>
        <div className="field area">
          <textarea maxLength={300} placeholder="Es. il cassonetto della carta è pieno da giorni" value={nota} onChange={(e) => setNota(e.target.value)} />
        </div>

        {errore && <p className="error">{errore}</p>}
        <button className="btn wide" type="submit" disabled={invio}>
          {invio ? 'Invio…' : 'Invia segnalazione'}
        </button>
      </form>

      {mie.length > 0 && (
        <>
          <h2 className="section-title">Le tue segnalazioni</h2>
          <ul className="near-list">
            {mie.map((s) => (
              <li key={s.id} className="near">
                <div className="near-row">
                  <span className="near-txt">
                    <strong>{TIPI_SEGNALAZIONE.find((t) => t.id === s.tipo)?.nome}</strong>
                    <small>
                      {quando(s.creata)}
                      {s.nota && ` · ${s.nota}`}
                    </small>
                  </span>
                  <span className={`status ${s.stato.replace(/ /g, '-')}`}>{s.stato}</span>
                </div>
                {s.foto && (
                  <button
                    className="ghost"
                    style={{ marginTop: 8, alignSelf: 'flex-start' }}
                    onClick={async () => setVedi({ id: s.id, src: await fotoSegnalazione(s.id) })}
                  >
                    Vedi foto
                  </button>
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      {vedi && (
        <div className="modal" onClick={() => setVedi(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            {vedi.src ? <img src={vedi.src} alt="Foto della segnalazione" /> : <p>Foto non disponibile.</p>}
            <button className="btn wide" style={{ marginTop: 14 }} onClick={() => setVedi(null)}>
              Chiudi
            </button>
          </div>
        </div>
      )}
    </>
  );
}
