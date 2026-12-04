import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { compra } from '../auth';
import { BackButton, Screen } from '../ui';
import { euro } from '../viaggi';

const URL = import.meta.env.VITE_SUPABASE_URL as string;
const KEY = import.meta.env.VITE_SUPABASE_KEY as string;

type Voce = { tipo: string; nome: string; prezzo: number; durata_min: number };

const DESCR: Record<string, string> = {
  BIT: 'Bus e tram illimitati per 100 minuti, 1 viaggio in metro',
  R24: 'Viaggi illimitati per 24 ore dalla convalida',
  R48: 'Viaggi illimitati per 48 ore dalla convalida',
  R72: 'Viaggi illimitati per 72 ore dalla convalida',
  CIS: 'Viaggi illimitati per 7 giorni',
};

export default function Acquista() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const [listino, setListino] = useState<Voce[]>([]);
  const [tipo, setTipo] = useState(params.get('tipo') || 'BIT');
  const [n, setN] = useState(1);
  const [fase, setFase] = useState<'scelta' | 'paga' | 'fatto'>('scelta');
  const [errore, setErrore] = useState('');
  const [attesa, setAttesa] = useState(false);

  useEffect(() => {
    fetch(`${URL}/rest/v1/raise_listino?select=tipo,nome,prezzo,durata_min&order=ordine`, { headers: { apikey: KEY } })
      .then((r) => r.json())
      .then((d: Voce[]) => setListino(d.map((v) => ({ ...v, prezzo: +v.prezzo }))))
      .catch(() => setErrore('Non riesco a caricare i biglietti.'));
  }, []);

  const voce = listino.find((v) => v.tipo === tipo);
  const totale = (voce?.prezzo ?? 0) * n;

  async function paga() {
    setErrore('');
    setAttesa(true);
    try {
      await new Promise((r) => setTimeout(r, 900)); // finto pagamento
      await compra(tipo, n);
      setFase('fatto');
    } catch (e) {
      setErrore((e as Error).message);
    } finally {
      setAttesa(false);
    }
  }

  if (fase === 'fatto')
    return (
      <Screen className="unlocked">
        <div className="done-badge">✓</div>
        <h1 className="title small-title">Acquisto completato</h1>
        <p className="unlock-txt">
          {n} × {voce?.nome} · {euro(totale)}
        </p>
        <p className="unlock-name">Lo trovi nella sezione Biglietti: convalidalo appena sali.</p>
        <button className="btn wide" onClick={() => nav('/biglietti', { replace: true })}>
          Vai ai biglietti
        </button>
        <button className="ghost center" onClick={() => nav('/mobilita')}>
          Torna a Mobilità
        </button>
      </Screen>
    );

  return (
    <Screen className="mappage buy">
      <BackButton />
      <h1 className="title small-title">{fase === 'paga' ? 'Riepilogo' : 'Biglietti ATAC'}</h1>

      {fase === 'scelta' && (
        <div className="tickets">
          {listino.length === 0 && !errore && <p className="sg-info">Carico i biglietti…</p>}
          {listino.map((v) => (
            <button key={v.tipo} className={`ticket-opt ${tipo === v.tipo ? 'on' : ''}`} onClick={() => setTipo(v.tipo)}>
              <span className="to-radio" />
              <span className="to-txt">
                <strong>{v.nome}</strong>
                <small>{DESCR[v.tipo]}</small>
              </span>
              <span className="to-price">{euro(v.prezzo)}</span>
            </button>
          ))}
        </div>
      )}

      {voce && (
        <div className="ticket-card summary">
          <div className="tc-top">
            <span className="tc-badge">ATAC</span>
            <span className="tc-price">{euro(voce.prezzo)}</span>
          </div>
          <strong>{voce.nome}</strong>
          <small>{DESCR[voce.tipo]}</small>
          <div className="qty">
            <span>Quantità</span>
            <div className="stepper">
              <button onClick={() => setN(Math.max(1, n - 1))} disabled={n <= 1 || fase === 'paga'} aria-label="Meno">
                −
              </button>
              <b>{n}</b>
              <button onClick={() => setN(Math.min(10, n + 1))} disabled={n >= 10 || fase === 'paga'} aria-label="Più">
                +
              </button>
            </div>
          </div>
        </div>
      )}

      {fase === 'paga' && (
        <div className="pay-box">
          <p className="pay-title">Metodo di pagamento</p>
          <div className="pay-method">
            <span className="card-chip" />
            <span>
              <strong>Carta di prova</strong>
              <small>Pagamento simulato: nessun addebito</small>
            </span>
          </div>
        </div>
      )}

      {errore && <p className="error">{errore}</p>}

      <div className="buy-bar">
        <div className="total">
          <span>Totale</span>
          <strong>{euro(totale)}</strong>
        </div>
        {fase === 'scelta' ? (
          <button className="btn wide" disabled={!voce} onClick={() => setFase('paga')}>
            Continua
          </button>
        ) : (
          <button className="btn wide" disabled={attesa} onClick={paga}>
            {attesa ? 'Pagamento in corso…' : `Paga ${euro(totale)}`}
          </button>
        )}
      </div>
    </Screen>
  );
}
