import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import QRCode from 'qrcode';
import { convalida, mieiBiglietti, type Biglietto } from '../auth';
import NavBar from '../NavBar';
import { Screen } from '../ui';

function stato(b: Biglietto, ora: number) {
  if (!b.convalidato_il) return { tipo: 'nuovo' as const, resto: 0 };
  const fine = new Date(b.convalidato_il).getTime() + b.durata_min * 60000;
  return fine > ora ? { tipo: 'attivo' as const, resto: fine - ora } : { tipo: 'scaduto' as const, resto: 0 };
}

function durata(ms: number) {
  const s = Math.floor(ms / 1000);
  const g = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  if (g > 0) return `${g} g ${h} h`;
  if (h > 0) return `${h} h ${String(m).padStart(2, '0')} min`;
  return `${m}:${ss}`;
}

export default function Biglietti() {
  const nav = useNavigate();
  const [lista, setLista] = useState<Biglietto[] | null>(null);
  const [errore, setErrore] = useState('');
  const [ora, setOra] = useState(Date.now());
  const [qr, setQr] = useState<Record<string, string>>({});
  const [conferma, setConferma] = useState<Biglietto | null>(null);

  const carica = useCallback(() => {
    mieiBiglietti().then(setLista, (e: Error) => setErrore(e.message));
  }, []);

  useEffect(carica, [carica]);
  useEffect(() => {
    const t = setInterval(() => setOra(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  // QR per i biglietti attivi
  useEffect(() => {
    lista
      ?.filter((b) => stato(b, Date.now()).tipo === 'attivo' && !qr[b.id])
      .forEach((b) =>
        QRCode.toDataURL(`RAISE:BIGLIETTO:${b.id}`, { width: 360, margin: 1, color: { dark: '#000000', light: '#fff5e2' } }).then((u) =>
          setQr((q) => ({ ...q, [b.id]: u })),
        ),
      );
  }, [lista, qr]);

  async function convalidaOra(b: Biglietto) {
    setConferma(null);
    try {
      await convalida(b.id);
      carica();
    } catch (e) {
      setErrore((e as Error).message);
    }
  }

  const ordinati = (lista ?? [])
    .map((b) => ({ b, s: stato(b, ora) }))
    .sort((x, y) => ['attivo', 'nuovo', 'scaduto'].indexOf(x.s.tipo) - ['attivo', 'nuovo', 'scaduto'].indexOf(y.s.tipo));

  return (
    <Screen className="tabpage mappage">
      <h1 className="title small-title">Biglietti</h1>
      {errore && <p className="error">{errore}</p>}

      {lista && lista.length === 0 && (
        <div className="wip-card">
          <div className="wip-icon">
            <svg viewBox="0 0 24 24" fill="#fff5e2">
              <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5V9a3 3 0 0 0 0 6v2.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5V15a3 3 0 0 0 0-6z" />
            </svg>
          </div>
          <p>Non hai ancora biglietti.</p>
          <p className="muted">Comprali dalla sezione Mobilità e ritrovali qui, pronti da convalidare.</p>
        </div>
      )}
      {!lista && !errore && <p className="sg-info">Carico i tuoi biglietti…</p>}

      <div className="my-tickets">
        {ordinati.map(({ b, s }) => (
          <div key={b.id} className={`my-ticket ${s.tipo}`}>
            <div className="mt-top">
              <span className="tc-badge">ATAC</span>
              <span className={`mt-state ${s.tipo}`}>{s.tipo === 'nuovo' ? 'Da convalidare' : s.tipo === 'attivo' ? 'Attivo' : 'Scaduto'}</span>
            </div>
            <strong>{b.nome}</strong>
            <small>
              Acquistato il {new Date(b.acquistato_il).toLocaleDateString('it-IT')} alle{' '}
              {new Date(b.acquistato_il).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}
            </small>

            {s.tipo === 'nuovo' && (
              <button className="btn wide" onClick={() => setConferma(b)}>
                Convalida
              </button>
            )}

            {s.tipo === 'attivo' && (
              <div className="mt-active">
                {qr[b.id] && <img src={qr[b.id]} alt="QR del biglietto" />}
                <div>
                  <span>Valido ancora</span>
                  <b>{durata(s.resto)}</b>
                  <small>Mostra il QR al controllore</small>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {lista && (
        <button className="btn wide" style={{ marginTop: 18 }} onClick={() => nav('/mobilita/acquista')}>
          Compra biglietti
        </button>
      )}

      {conferma && (
        <div className="modal" onClick={() => setConferma(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <p className="modal-kicker">Convalida</p>
            <h3>{conferma.nome}</h3>
            <p className="modal-note" style={{ fontSize: 14 }}>
              Convalidalo appena sali sul mezzo: da quel momento parte il tempo ({conferma.durata_min >= 1440 ? `${conferma.durata_min / 1440 >= 7 ? '7 giorni' : `${conferma.durata_min / 60} ore`}` : `${conferma.durata_min} minuti`}).
            </p>
            <button className="btn wide" onClick={() => convalidaOra(conferma)}>
              Convalida ora
            </button>
            <button className="ghost center" onClick={() => setConferma(null)}>
              Annulla
            </button>
          </div>
        </div>
      )}

      <NavBar />
    </Screen>
  );
}
