import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import jsQR from 'jsqr';
import { sblocca, type Sblocco } from '../auth';
import { linkIndicazioni } from '../geo';
import NavBar from '../NavBar';
import { Screen } from '../ui';
import { BagniIcon, NasoniIcon } from '../CardIcons';

type Stato = 'spenta' | 'avvio' | 'attiva' | 'negata' | 'nonsupportata';

export default function Scansiona() {
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const raf = useRef(0);
  const occupato = useRef(false);

  const [cam, setCam] = useState<Stato>('spenta');
  const [codice, setCodice] = useState('');
  const [errore, setErrore] = useState('');
  const [attesa, setAttesa] = useState(false);
  const [ok, setOk] = useState<Sblocco | null>(null);

  const ferma = useCallback(() => {
    cancelAnimationFrame(raf.current);
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    setCam((c) => (c === 'attiva' || c === 'avvio' ? 'spenta' : c));
  }, []);

  useEffect(() => ferma, [ferma]);

  const invia = useCallback(
    async (testo: string) => {
      if (occupato.current) return;
      occupato.current = true;
      setErrore('');
      setAttesa(true);
      try {
        const r = await sblocca(testo);
        ferma();
        setOk(r);
      } catch (e) {
        setErrore((e as Error).message);
      } finally {
        setAttesa(false);
        setTimeout(() => (occupato.current = false), 1500);
      }
    },
    [ferma],
  );

  const leggi = useCallback(() => {
    const v = video.current;
    const c = canvas.current;
    if (v && c && v.readyState >= 2) {
      const w = 360;
      const h = Math.round((v.videoHeight / v.videoWidth) * w) || 360;
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d', { willReadFrequently: true })!;
      ctx.drawImage(v, 0, 0, w, h);
      const qr = jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: 'dontInvert' });
      if (qr?.data) {
        if (qr.data.toUpperCase().startsWith('RAISE:')) invia(qr.data);
        else if (!occupato.current) setErrore('Questo QR non è di RAISE.');
      }
    }
    raf.current = requestAnimationFrame(leggi);
  }, [invia]);

  async function accendi() {
    setErrore('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setCam('nonsupportata');
      return;
    }
    setCam('avvio');
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
      stream.current = s;
      if (video.current) {
        video.current.srcObject = s;
        await video.current.play();
      }
      setCam('attiva');
      raf.current = requestAnimationFrame(leggi);
    } catch (e) {
      setCam((e as DOMException).name === 'NotAllowedError' ? 'negata' : 'nonsupportata');
    }
  }

  function manuale(e: FormEvent) {
    e.preventDefault();
    if (codice.trim()) invia(codice);
  }

  if (ok) return <Sbloccato r={ok} onFine={() => { setOk(null); setCodice(''); }} />;

  return (
    <Screen className="tabpage scanpage">
      <h1 className="title small-title">Scansiona</h1>
      <p className="scan-sub">Inquadra il QR su un bagno pubblico o su un nasone</p>

      <div className={`viewfinder ${cam}`}>
        <video ref={video} playsInline muted />
        <canvas ref={canvas} hidden />
        <span className="corner tl" />
        <span className="corner tr" />
        <span className="corner bl" />
        <span className="corner br" />
        {cam === 'attiva' && <span className="laser" />}
        {cam !== 'attiva' && (
          <div className="vf-msg">
            {cam === 'spenta' && (
              <button className="pill small" onClick={accendi}>
                Apri la fotocamera
              </button>
            )}
            {cam === 'avvio' && <p>Apro la fotocamera…</p>}
            {cam === 'negata' && (
              <>
                <p>Accesso alla fotocamera negato. Consentilo dalle impostazioni del browser, oppure inserisci il codice qui sotto.</p>
                <button className="pill small" onClick={accendi}>
                  Riprova
                </button>
              </>
            )}
            {cam === 'nonsupportata' && <p>Fotocamera non disponibile su questo dispositivo: inserisci il codice qui sotto.</p>}
          </div>
        )}
      </div>

      <form className="code-form" onSubmit={manuale}>
        <div className="field">
          <input
            placeholder="Oppure inserisci il codice"
            value={codice}
            onChange={(e) => setCodice(e.target.value.toUpperCase())}
            autoCapitalize="characters"
            autoComplete="off"
          />
        </div>
        <button className="btn" type="submit" disabled={attesa || !codice.trim()}>
          {attesa ? '…' : 'Invia'}
        </button>
      </form>
      {errore && <p className="error">{errore}</p>}

      <NavBar />
    </Screen>
  );
}

function Sbloccato({ r, onFine }: { r: Sblocco; onFine: () => void }) {
  const [resto, setResto] = useState(r.secondi);
  useEffect(() => {
    if (resto <= 0) return;
    const t = setTimeout(() => setResto((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [resto]);

  const bagno = r.tipo === 'bagno';
  const giro = 2 * Math.PI * 54;
  const finito = resto <= 0;

  return (
    <Screen className="tabpage unlocked">
      <h1 className="title small-title">{bagno ? 'Bagno sbloccato' : 'Nasone attivo'}</h1>

      <div className="ring">
        <svg viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" className="ring-bg" />
          <circle
            cx="60"
            cy="60"
            r="54"
            className="ring-fg"
            strokeDasharray={giro}
            strokeDashoffset={giro * (1 - resto / r.secondi)}
          />
        </svg>
        <div className="ring-in">
          <span className="ring-ico">{bagno ? <BagniIcon /> : <NasoniIcon />}</span>
          <strong>{finito ? '✓' : resto}</strong>
          <small>{finito ? 'fatto' : 'secondi'}</small>
        </div>
      </div>

      <p className="unlock-txt">
        {finito
          ? bagno
            ? 'La porta si è richiusa. Buona giornata!'
            : 'Il getto si è chiuso: niente acqua sprecata.'
          : bagno
            ? 'La porta è aperta: entra entro il tempo indicato.'
            : 'Il getto è aperto: riempi la borraccia.'}
      </p>
      {r.nome && <p className="unlock-name">{r.nome}</p>}

      <div className="unlock-actions">
        <button className="btn wide" onClick={onFine}>
          {finito ? 'Fatto' : 'Chiudi'}
        </button>
        <a className="ghost center" href={linkIndicazioni(r)} target="_blank" rel="noreferrer">
          Vedi su Google Maps
        </a>
      </div>
      <p className="demo-note">Simulazione per la presentazione: nessuna porta reale viene aperta.</p>

      <NavBar />
    </Screen>
  );
}
