import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROMA, useMappaPos } from '../geo';
import ModoIcon from '../ModoIcon';
import PercorsoMap, { type Linea, type Segno } from '../PercorsoMap';
import { cercaIndirizzi, cercaMezzi, cercaStrada, durataIT, oraIT, type Itinerario, type Strada, type Tratto } from '../percorsi';
import { euro, METE, type Luogo } from '../viaggi';

type Campo = 'da' | 'a';
type Modo = 'mezzi' | 'auto' | 'piedi' | 'bici';
type Stato<T> = { stato: 'vuoto' } | { stato: 'carico' } | { stato: 'ok'; dati: T } | { stato: 'errore'; msg: string };

const COLORE_STRADA: Record<Exclude<Modo, 'mezzi'>, string> = { auto: '#1a73e8', piedi: '#007d77', bici: '#2e9e4f' };

export default function Mobilita() {
  const nav = useNavigate();
  const pos = useMappaPos();
  const qui: Luogo = pos.utente ? { ...pos.utente, nome: 'La tua posizione' } : { ...ROMA, nome: 'Centro di Roma', sotto: 'Piazza Venezia' };

  const [da, setDa] = useState<Luogo | null>(null);
  const [a, setA] = useState<Luogo | null>(null);
  const [campo, setCampo] = useState<Campo | null>(null);
  const [q, setQ] = useState('');
  const [sugg, setSugg] = useState<Luogo[]>([]);
  const [cerco, setCerco] = useState(false);

  const [modo, setModo] = useState<Modo>('mezzi');
  const [quando, setQuando] = useState<string>(''); // "" = adesso, altrimenti "HH:MM"
  const [mezzi, setMezzi] = useState<Stato<Itinerario[]>>({ stato: 'vuoto' });
  const [strade, setStrade] = useState<Record<'auto' | 'piedi' | 'bici', Stato<Strada>>>({
    auto: { stato: 'vuoto' },
    piedi: { stato: 'vuoto' },
    bici: { stato: 'vuoto' },
  });
  const [sel, setSel] = useState<number | null>(null); // itinerario aperto nel dettaglio
  const [grande, setGrande] = useState(false);
  const [vh, setVh] = useState(window.innerHeight);
  const topRef = useRef<HTMLDivElement>(null);
  const [topH, setTopH] = useState(170);

  const partenza = da ?? qui;

  useEffect(() => {
    const f = () => setVh(window.innerHeight);
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, []);
  useEffect(() => {
    if (topRef.current) setTopH(topRef.current.getBoundingClientRect().bottom);
  });

  // ricerca indirizzi
  useEffect(() => {
    if (!campo || q.trim().length < 3) {
      setSugg([]);
      return;
    }
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      setCerco(true);
      cercaIndirizzi(q.trim(), partenza, ctrl.signal)
        .then(setSugg)
        .catch((e) => {
          if (e.name !== 'AbortError') {
            const f = q.trim().toLowerCase();
            setSugg(METE.filter((m) => m.nome.toLowerCase().includes(f)));
          }
        })
        .finally(() => setCerco(false));
    }, 400);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, campo]);

  // calcola i percorsi
  const chiave = a ? `${partenza.lat},${partenza.lng}>${a.lat},${a.lng}@${quando}` : '';
  useEffect(() => {
    if (!a) return;
    const ctrl = new AbortController();
    setSel(null);
    let ora: Date | undefined;
    if (quando) {
      const [h, m] = quando.split(':').map(Number);
      ora = new Date();
      ora.setHours(h, m, 0, 0);
      if (ora.getTime() < Date.now() - 5 * 60000) ora.setDate(ora.getDate() + 1);
    }
    setMezzi({ stato: 'carico' });
    cercaMezzi(partenza, a, ora, ctrl.signal).then(
      (dati) => setMezzi(dati.length ? { stato: 'ok', dati } : { stato: 'errore', msg: 'Nessun percorso con i mezzi a quest’ora.' }),
      (e) => e.name !== 'AbortError' && setMezzi({ stato: 'errore', msg: e.message }),
    );
    (['auto', 'piedi', 'bici'] as const).forEach((m) => {
      setStrade((s) => ({ ...s, [m]: { stato: 'carico' } }));
      cercaStrada(m, partenza, a, ctrl.signal).then(
        (dati) => setStrade((s) => ({ ...s, [m]: { stato: 'ok', dati } })),
        (e) => e.name !== 'AbortError' && setStrade((s) => ({ ...s, [m]: { stato: 'errore', msg: e.message } })),
      );
    });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chiave]);

  function scegli(l: Luogo | null) {
    if (campo === 'da') setDa(l);
    else setA(l);
    setCampo(null);
    setQ('');
    setGrande(false);
  }

  function scambia() {
    if (!a) return;
    const vecchio = da;
    setDa(a);
    setA(vecchio ?? qui);
  }

  function chiudi() {
    setA(null);
    setDa(null);
    setSel(null);
    setMezzi({ stato: 'vuoto' });
  }

  // cosa disegnare sulla mappa
  const itinerari = mezzi.stato === 'ok' ? mezzi.dati : [];
  const scelto = modo === 'mezzi' ? itinerari[sel ?? 0] : undefined;
  const strada = modo !== 'mezzi' && strade[modo].stato === 'ok' ? (strade[modo] as { dati: Strada }).dati : undefined;

  const { linee, segni } = useMemo(() => {
    const linee: Linea[] = [];
    const segni: Segno[] = [];
    if (!a) return { linee, segni };
    segni.push({ ...partenza, tipo: 'da' }, { ...a, tipo: 'a' });
    if (scelto) {
      scelto.tratti.forEach((t, i) => {
        if (t.modo === 'piedi') linee.push({ coords: t.coords, colore: '#3b6fd8', tratteggio: true, spessore: 6 });
        else {
          linee.push({ coords: t.coords, colore: t.colore, spessore: 7 });
          const p0 = t.coords[0];
          const p1 = t.coords[t.coords.length - 1];
          segni.push({ lat: p0[0], lng: p0[1], tipo: 'cambio', testo: t.da.nome });
          if (i === scelto.tratti.length - 1 || scelto.tratti[i + 1]?.modo === 'piedi')
            segni.push({ lat: p1[0], lng: p1[1], tipo: 'cambio', testo: t.a.nome });
        }
      });
    } else if (strada && modo !== 'mezzi') {
      linee.push({ coords: strada.coords, colore: COLORE_STRADA[modo], tratteggio: modo === 'piedi', spessore: modo === 'piedi' ? 6 : 7 });
    }
    return { linee, segni };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scelto, strada, modo, a?.lat, a?.lng, partenza.lat, partenza.lng]);

  const altezzaPannello = Math.round(vh * (grande || campo ? 0.82 : sel != null ? 0.6 : a ? 0.5 : 0.46));

  const durataModo = (m: Modo) => {
    if (m === 'mezzi') return mezzi.stato === 'ok' ? durataIT(Math.min(...mezzi.dati.map((x) => x.min))) : mezzi.stato === 'carico' ? '…' : '–';
    const s = strade[m];
    return s.stato === 'ok' ? durataIT(s.dati.min) : s.stato === 'carico' ? '…' : '–';
  };

  return (
    <main className="screen mobility-full">
      <div className="mf-map">
        <PercorsoMap linee={linee} segni={segni} utente={pos.utente} centro={pos.centro} margineBasso={altezzaPannello} margineAlto={topH} />
      </div>

      {/* --- campi partenza / arrivo --- */}
      <div className="mf-top" ref={topRef}>
        <button className="mf-back" onClick={() => (a ? chiudi() : nav('/home'))} aria-label="Indietro">
          <svg viewBox="0 0 20 16" fill="none" stroke="#fff5e2" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 8H1M8 1 1 8l7 7" />
          </svg>
        </button>
        <div className="mf-fields">
          <label className={`mf-f ${campo === 'da' ? 'on' : ''}`}>
            <i className="pf-dot from" />
            <input
              placeholder="Partenza"
              value={campo === 'da' ? q : partenza.nome}
              onFocus={() => { setCampo('da'); setQ(''); }}
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
          <span className="mf-dots" />
          <label className={`mf-f ${campo === 'a' ? 'on' : ''}`}>
            <i className="pf-dot to" />
            <input
              placeholder="Dove vuoi andare?"
              value={campo === 'a' ? q : a?.nome ?? ''}
              onFocus={() => { setCampo('a'); setQ(''); }}
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
        </div>
        <button className="mf-swap" onClick={scambia} disabled={!a} aria-label="Inverti partenza e arrivo">
          <svg viewBox="0 0 24 24" fill="none" stroke="#fff5e2" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 4v15M4.5 15.5 8 19l3.5-3.5M16 20V5M12.5 8.5 16 5l3.5 3.5" />
          </svg>
        </button>
      </div>

      {/* --- pannello in basso --- */}
      <section className="sheet" style={{ height: altezzaPannello }}>
        <button className="sheet-handle" onClick={() => setGrande(!grande)} aria-label={grande ? 'Riduci' : 'Espandi'}>
          <span />
        </button>
        <div className="sheet-body">
          {campo ? (
            <Suggerimenti
              campo={campo}
              qui={qui}
              gps={!!pos.utente}
              q={q}
              cerco={cerco}
              sugg={sugg}
              onScegli={scegli}
              onAnnulla={() => { setCampo(null); setQ(''); }}
            />
          ) : !a ? (
            <Inizio onMeta={setA} onBiglietti={(t) => nav(`/mobilita/acquista${t ? `?tipo=${t}` : ''}`)} />
          ) : sel != null && scelto ? (
            <Dettaglio it={scelto} onIndietro={() => setSel(null)} onBiglietto={() => nav('/mobilita/acquista?tipo=BIT')} a={a} />
          ) : (
            <>
              <div className="modes">
                {(
                  [
                    ['auto', 'Auto'],
                    ['mezzi', 'Mezzi'],
                    ['piedi', 'A piedi'],
                    ['bici', 'Bici'],
                  ] as const
                ).map(([m, nome]) => (
                  <button key={m} className={`mode ${modo === m ? 'on' : ''}`} onClick={() => { setModo(m); setSel(null); }}>
                    <ModoIcon modo={m === 'mezzi' ? 'bus' : m === 'auto' ? 'taxi' : m === 'bici' ? 'bici' : 'piedi'} />
                    <span>{durataModo(m)}</span>
                    <small>{nome}</small>
                  </button>
                ))}
              </div>

              {modo === 'mezzi' ? (
                <ListaMezzi stato={mezzi} quando={quando} setQuando={setQuando} onApri={(i) => { setSel(i); setGrande(false); }} />
              ) : (
                <DettaglioStrada modo={modo} stato={strade[modo]} a={a} />
              )}
              <p className="credits">
                Orari reali da{' '}
                <a href="https://transitous.org/sources/" target="_blank" rel="noreferrer">
                  Transitous
                </a>{' '}
                (dati Roma Mobilità). Strade: © OpenStreetMap, OSRM.
              </p>
            </>
          )}
        </div>
      </section>
    </main>
  );
}

/* ---------------- pezzi ---------------- */

function Suggerimenti(p: {
  campo: Campo;
  qui: Luogo;
  gps: boolean;
  q: string;
  cerco: boolean;
  sugg: Luogo[];
  onScegli: (l: Luogo | null) => void;
  onAnnulla: () => void;
}) {
  const lista = p.q.trim().length < 3 ? METE : p.sugg;
  return (
    <div className="suggest flat">
      {p.campo === 'da' && (
        <button className="sg" onClick={() => p.onScegli(null)}>
          <span className="sg-ico">◎</span>
          <span>
            <strong>{p.qui.nome}</strong>
            <small>{p.gps ? 'Usa il GPS' : 'Posizione non disponibile'}</small>
          </span>
        </button>
      )}
      {p.q.trim().length < 3 && <p className="sg-head">Mete veloci</p>}
      {p.cerco && <p className="sg-info">Cerco…</p>}
      {lista.map((l) => (
        <button key={`${l.nome}${l.lat}`} className="sg" onClick={() => p.onScegli(l)}>
          <span className="sg-ico">⌖</span>
          <span>
            <strong>{l.nome}</strong>
            {l.sotto && <small>{l.sotto}</small>}
          </span>
        </button>
      ))}
      {p.q.trim().length >= 3 && !p.cerco && p.sugg.length === 0 && <p className="sg-info">Nessun risultato a Roma.</p>}
      <button className="ghost center" onClick={p.onAnnulla}>
        Annulla
      </button>
    </div>
  );
}

function Inizio({ onMeta, onBiglietti }: { onMeta: (l: Luogo) => void; onBiglietti: (tipo?: string) => void }) {
  return (
    <>
      <h2 className="section-title first">Dove vuoi andare?</h2>
      <div className="chips wrap">
        {METE.map((m) => (
          <button key={m.nome} className="chip" onClick={() => onMeta(m)}>
            {m.nome}
          </button>
        ))}
      </div>
      <h2 className="section-title">Biglietti consigliati</h2>
      <div className="ticket-card">
        <div className="tc-top">
          <span className="tc-badge">ATAC</span>
          <span className="tc-price">1,50 €</span>
        </div>
        <strong>BIT 100 minuti</strong>
        <small>Bus e tram illimitati per 100 minuti + 1 viaggio in metro</small>
        <button className="btn wide" onClick={() => onBiglietti('BIT')}>
          Acquista
        </button>
      </div>
      <button className="ghost center" onClick={() => onBiglietti()}>
        Tutti i biglietti ATAC
      </button>
    </>
  );
}

export function Badge({ t }: { t: Tratto }) {
  if (t.modo === 'metro')
    return (
      <span className="lb">
        <b className="lb-m">M</b>
        <b className="lb-x" style={{ background: t.colore, color: t.coloreTesto }}>
          {t.linea}
        </b>
      </span>
    );
  return (
    <span className="lb">
      <ModoIcon modo={t.modo === 'treno' ? 'treno' : t.modo === 'tram' ? 'tram' : 'bus'} />
      <b className="lb-x" style={{ background: t.colore, color: t.coloreTesto }}>
        {t.linea}
      </b>
    </span>
  );
}

function Catena({ it }: { it: Itinerario }) {
  return (
    <div className="chain">
      {it.tratti.map((t, i) => (
        <span key={i} className="chain-el">
          {i > 0 && <i className="leg-sep">›</i>}
          {t.modo === 'piedi' ? (
            <span className="walk-chip">
              <ModoIcon modo="piedi" />
              {t.min}
            </span>
          ) : (
            <Badge t={t} />
          )}
        </span>
      ))}
    </div>
  );
}

function ListaMezzi({
  stato,
  quando,
  setQuando,
  onApri,
}: {
  stato: Stato<Itinerario[]>;
  quando: string;
  setQuando: (s: string) => void;
  onApri: (i: number) => void;
}) {
  const avvisi = stato.stato === 'ok' ? [...new Set(stato.dati.flatMap((x) => x.avvisi))] : [];
  return (
    <>
      <div className="when">
        <label className="when-chip">
          <span>Partenza: {quando || 'adesso'}</span>
          <input type="time" value={quando} onChange={(e) => setQuando(e.target.value)} />
        </label>
        {quando && (
          <button className="when-chip reset" onClick={() => setQuando('')}>
            Adesso
          </button>
        )}
      </div>

      {avvisi.length > 0 && (
        <div className="alert-box">
          <strong>⚠ {avvisi[0]}</strong>
          {avvisi.length > 1 && <small>+ altri {avvisi.length - 1} avvisi</small>}
        </div>
      )}

      {stato.stato === 'carico' && <p className="sg-info">Cerco i percorsi con bus, metro e tram…</p>}
      {stato.stato === 'errore' && <p className="error">{stato.msg}</p>}
      {stato.stato === 'ok' &&
        stato.dati.map((it, i) => {
          const primo = it.tratti.find((t) => t.modo !== 'piedi');
          return (
            <button key={it.id} className="itin" onClick={() => onApri(i)}>
              <div className="itin-min">
                <strong>{it.min}</strong>
                <small>min</small>
              </div>
              <div className="itin-body">
                <span className="itin-time">
                  {oraIT(it.partenza)} – {oraIT(it.arrivo)}
                </span>
                <Catena it={it} />
                {primo && (
                  <small className="itin-from">
                    {oraIT(primo.da.ora)} da {primo.da.nome}
                  </small>
                )}
                {it.avvisi.length > 0 && <small className="itin-alert">⚠ {it.avvisi[0]}</small>}
              </div>
            </button>
          );
        })}
    </>
  );
}

function Dettaglio({ it, a, onIndietro, onBiglietto }: { it: Itinerario; a: Luogo; onIndietro: () => void; onBiglietto: () => void }) {
  const [aperte, setAperte] = useState<Record<number, boolean>>({});
  return (
    <div className="detail">
      <button className="ghost" onClick={onIndietro}>
        ‹ Tutti i percorsi
      </button>
      <div className="detail-head">
        <div>
          <strong>{durataIT(it.min)}</strong>
          <small>
            {oraIT(it.partenza)} – {oraIT(it.arrivo)} · {it.cambi === 0 ? 'nessun cambio' : `${it.cambi} ${it.cambi === 1 ? 'cambio' : 'cambi'}`}
          </small>
        </div>
        <button className="pill small" onClick={onBiglietto}>
          Biglietto {euro(1.5)}
        </button>
      </div>
      {it.avvisi.length > 0 && (
        <div className="alert-box">
          {it.avvisi.map((x) => (
            <strong key={x}>⚠ {x}</strong>
          ))}
        </div>
      )}

      <ol className="timeline">
        {it.tratti.map((t, i) =>
          t.modo === 'piedi' ? (
            <li key={i} className="tl walk">
              <span className="tl-time">{oraIT(t.da.ora)}</span>
              <span className="tl-rail dots" />
              <div className="tl-body">
                <strong>{i === 0 ? 'Partenza' : t.da.nome}</strong>
                <button className="tl-sub" onClick={() => setAperte({ ...aperte, [i]: !aperte[i] })}>
                  <ModoIcon modo="piedi" /> A piedi · {t.min} min{t.metri ? ` (${Math.round(t.metri / 10) * 10} m)` : ''} {t.passi.length > 0 && (aperte[i] ? '▴' : '▾')}
                </button>
                {aperte[i] && (
                  <ul className="steps-txt">
                    {t.passi.map((p, k) => (
                      <li key={k}>{p}</li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ) : (
            <li key={i} className="tl ride">
              <span className="tl-time">{oraIT(t.da.ora)}</span>
              <span className="tl-rail" style={{ background: t.colore }} />
              <div className="tl-body">
                <strong>{t.da.nome}</strong>
                <div className="tl-line">
                  <Badge t={t} />
                  {t.direzione && <span>direzione {t.direzione}</span>}
                </div>
                <button className="tl-sub" onClick={() => setAperte({ ...aperte, [i]: !aperte[i] })}>
                  {t.fermate.length + 1} fermate · {t.min} min {t.fermate.length > 0 && (aperte[i] ? '▴' : '▾')}
                </button>
                {aperte[i] && (
                  <ul className="stops">
                    {t.fermate.map((f, k) => (
                      <li key={k}>
                        <span>{oraIT(f.ora)}</span> {f.nome}
                      </li>
                    ))}
                  </ul>
                )}
                <p className="tl-off">
                  Scendi a <b>{t.a.nome}</b> · {oraIT(t.a.ora)}
                </p>
              </div>
            </li>
          ),
        )}
        <li className="tl end">
          <span className="tl-time">{oraIT(it.arrivo)}</span>
          <span className="tl-rail end" />
          <div className="tl-body">
            <strong>{a.nome}</strong>
            <small>Arrivo</small>
          </div>
        </li>
      </ol>
    </div>
  );
}

function DettaglioStrada({ modo, stato, a }: { modo: 'auto' | 'piedi' | 'bici'; stato: Stato<Strada>; a: Luogo }) {
  const [tutti, setTutti] = useState(false);
  if (stato.stato === 'carico' || stato.stato === 'vuoto') return <p className="sg-info">Calcolo il percorso…</p>;
  if (stato.stato === 'errore') return <p className="error">{stato.msg}</p>;
  const s = stato.dati;
  const arrivo = new Date(Date.now() + s.min * 60000);
  const passi = tutti ? s.passi : s.passi.slice(0, 6);
  const gm = `https://www.google.com/maps/dir/?api=1&destination=${a.lat},${a.lng}&travelmode=${modo === 'auto' ? 'driving' : modo === 'bici' ? 'bicycling' : 'walking'}`;
  return (
    <div className="detail">
      <div className="detail-head">
        <div>
          <strong>{durataIT(s.min)}</strong>
          <small>
            {s.km.toFixed(1).replace('.', ',')} km · arrivo alle {oraIT(arrivo)}
          </small>
        </div>
        <a className="pill small" href={gm} target="_blank" rel="noreferrer">
          Avvia
        </a>
      </div>
      {modo === 'auto' && (
        <div className="taxi-row">
          <ModoIcon modo="taxi" />
          <span>
            <strong>Taxi</strong>
            <small>circa {euro(Math.round((3.5 + s.km * 1.3) * 2) / 2)} · stima</small>
          </span>
        </div>
      )}
      <ol className="turns">
        {passi.map((p, i) => (
          <li key={i}>
            <span>{p.testo}</span>
            {p.metri > 0 && <small>{p.metri >= 1000 ? `${(p.metri / 1000).toFixed(1).replace('.', ',')} km` : `${Math.round(p.metri / 10) * 10} m`}</small>}
          </li>
        ))}
      </ol>
      {s.passi.length > 6 && (
        <button className="ghost center" onClick={() => setTutti(!tutti)}>
          {tutti ? 'Mostra meno' : `Mostra tutte le ${s.passi.length} indicazioni`}
        </button>
      )}
    </div>
  );
}
