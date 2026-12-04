import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROMA, useMappaPos } from '../geo';
import ModoIcon from '../ModoIcon';
import RouteMap from '../RouteMap';
import { BackButton, Screen } from '../ui';
import { cercaLuoghi, euro, METE, ora, stimaPercorsi, type Luogo, type Percorso } from '../viaggi';

type Campo = 'da' | 'a';

export default function Mobilita() {
  const nav = useNavigate();
  const pos = useMappaPos();
  const qui: Luogo = pos.utente ? { ...pos.utente, nome: 'La mia posizione' } : { ...ROMA, nome: 'Centro di Roma', sotto: 'Piazza Venezia' };

  const [da, setDa] = useState<Luogo | null>(null); // null = la mia posizione
  const [a, setA] = useState<Luogo | null>(null);
  const [campo, setCampo] = useState<Campo | null>(null);
  const [q, setQ] = useState('');
  const [risultati, setRisultati] = useState<Luogo[]>([]);
  const [cerco, setCerco] = useState(false);
  const [aperto, setAperto] = useState<string | null>(null);
  const inputA = useRef<HTMLInputElement>(null);

  const partenza = da ?? qui;

  // ricerca con piccolo ritardo mentre scrivi
  useEffect(() => {
    if (!campo || q.trim().length < 3) {
      setRisultati([]);
      return;
    }
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      setCerco(true);
      cercaLuoghi(q.trim(), partenza, ctrl.signal)
        .then(setRisultati)
        .catch(() => {
          if (!ctrl.signal.aborted) {
            const f = q.trim().toLowerCase();
            setRisultati(METE.filter((m) => m.nome.toLowerCase().includes(f)));
          }
        })
        .finally(() => setCerco(false));
    }, 350);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, campo]);

  function scegli(l: Luogo | null) {
    if (campo === 'da') setDa(l);
    else setA(l);
    setCampo(null);
    setQ('');
    setAperto(null);
  }

  function scambia() {
    if (!a) return;
    const vecchioDa = da;
    setDa(a);
    setA(vecchioDa ?? qui);
  }

  const piano = useMemo(
    () => (a ? stimaPercorsi(partenza, a) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [a?.lat, a?.lng, partenza.lat, partenza.lng],
  );

  return (
    <Screen className="mappage mobility">
      <BackButton to="/home" />
      <h1 className="title small-title">Pianifica un viaggio</h1>

      <div className="planner">
        <div className="planner-fields">
          <label className={`pf ${campo === 'da' ? 'on' : ''}`}>
            <i className="pf-dot from" />
            <input
              placeholder="Partenza"
              value={campo === 'da' ? q : partenza.nome}
              onFocus={() => { setCampo('da'); setQ(''); }}
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
          <label className={`pf ${campo === 'a' ? 'on' : ''}`}>
            <i className="pf-dot to" />
            <input
              ref={inputA}
              placeholder="Dove vuoi andare?"
              value={campo === 'a' ? q : a?.nome ?? ''}
              onFocus={() => { setCampo('a'); setQ(''); }}
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
        </div>
        <button className="swap" onClick={scambia} aria-label="Inverti partenza e arrivo" disabled={!a}>
          <svg viewBox="0 0 24 24" fill="none" stroke="#fff5e2" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 4v15M4.5 15.5 8 19l3.5-3.5M16 20V5M12.5 8.5 16 5l3.5 3.5" />
          </svg>
        </button>
      </div>

      {campo && (
        <div className="suggest">
          {campo === 'da' && (
            <button className="sg" onClick={() => scegli(null)}>
              <span className="sg-ico">◎</span>
              <span>
                <strong>{qui.nome}</strong>
                <small>{pos.utente ? 'Usa il GPS' : 'Posizione non disponibile'}</small>
              </span>
            </button>
          )}
          {cerco && <p className="sg-info">Cerco…</p>}
          {(q.trim().length < 3 ? METE : risultati).map((l) => (
            <button key={`${l.nome}${l.lat}`} className="sg" onClick={() => scegli(l)}>
              <span className="sg-ico">⌖</span>
              <span>
                <strong>{l.nome}</strong>
                {l.sotto && <small>{l.sotto}</small>}
              </span>
            </button>
          ))}
          {q.trim().length >= 3 && !cerco && risultati.length === 0 && <p className="sg-info">Nessun risultato a Roma.</p>}
          <button className="ghost center" onClick={() => { setCampo(null); setQ(''); }}>
            Annulla
          </button>
        </div>
      )}

      {!campo && !piano && (
        <>
          <h2 className="section-title">Mete veloci</h2>
          <div className="chips wrap">
            {METE.map((m) => (
              <button key={m.nome} className="chip" onClick={() => setA(m)}>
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
            <button className="btn wide" onClick={() => nav('/mobilita/acquista?tipo=BIT')}>
              Acquista
            </button>
          </div>

          <h2 className="section-title">Servizi in città</h2>
          <div className="services">
            <button className="service" onClick={() => inputA.current?.focus()}>
              <ModoIcon modo="bus" />
              <span>Trasporto pubblico</span>
            </button>
            <button className="service" onClick={() => nav('/mobilita/acquista')}>
              <svg viewBox="0 0 24 24" fill="#fff5e2">
                <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5V9a3 3 0 0 0 0 6v2.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5V15a3 3 0 0 0 0-6z" />
              </svg>
              <span>Tutti i biglietti</span>
            </button>
          </div>
        </>
      )}

      {!campo && piano && a && (
        <>
          <div className="map-panel route">
            <RouteMap da={partenza} a={a} />
          </div>

          <h2 className="section-title">Arrivaci velocemente</h2>
          <div className="route-card taxi">
            <Tempo p={piano.taxi} />
            <div className="rc-body">
              <div className="legs">
                <span className="leg">
                  <ModoIcon modo="taxi" /> Taxi
                </span>
              </div>
              <small>{piano.taxi.attesa} · circa {euro(piano.taxi.prezzo)}</small>
            </div>
          </div>

          <h2 className="section-title">Percorsi suggeriti</h2>
          <div className="routes">
            {piano.percorsi.map((p) => (
              <div key={p.id} className={`route-card ${aperto === p.id ? 'on' : ''}`} onClick={() => setAperto(aperto === p.id ? null : p.id)}>
                <div className="rc-row">
                  <Tempo p={p} />
                  <div className="rc-body">
                    <div className="legs">
                      {p.tratti.map((t, i) => (
                        <span key={i} className="leg">
                          {i > 0 && <i className="leg-sep">›</i>}
                          <ModoIcon modo={t.modo} />
                        </span>
                      ))}
                    </div>
                    <small>
                      {p.id === 'piedi' ? 'Nessun biglietto' : `Parte alle ${ora(p.partenza)}`}
                      {p.prezzo > 0 && <em className="price">{euro(p.prezzo)}</em>}
                    </small>
                  </div>
                </div>
                {aperto === p.id && (
                  <div className="rc-more">
                    <ol className="steps">
                      {p.tratti.map((t, i) => (
                        <li key={i}>
                          <ModoIcon modo={t.modo} />
                          <span>
                            {NOMI[t.modo]} · {t.min} min
                          </span>
                        </li>
                      ))}
                    </ol>
                    {p.attesa && <p className="rc-note">{p.attesa}</p>}
                    {p.biglietto && (
                      <button className="pill small" onClick={(e) => { e.stopPropagation(); nav(`/mobilita/acquista?tipo=${p.biglietto}`); }}>
                        Compra il biglietto · {euro(p.prezzo)}
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
          <p className="credits">Tempi e prezzi stimati per la presentazione. Ricerca luoghi: OpenStreetMap.</p>
        </>
      )}
    </Screen>
  );
}

const NOMI = { piedi: 'A piedi', bus: 'Bus', metro: 'Metro', tram: 'Tram', treno: 'Treno', taxi: 'Taxi' };

function Tempo({ p }: { p: Percorso }) {
  return (
    <div className="rc-time">
      <strong>
        {p.durata}
        <small> min</small>
      </strong>
      <span>
        {ora(p.partenza)}
        <br />
        {ora(p.arrivo)}
      </span>
    </div>
  );
}
