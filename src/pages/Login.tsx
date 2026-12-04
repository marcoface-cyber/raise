import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../auth';
import { BackButton, Screen, useToast } from '../ui';

export default function Login() {
  const nav = useNavigate();
  const [toast, showToast] = useToast();
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(id, password);
      nav('/home', { replace: true });
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <Screen className="auth login">
      <BackButton to="/" />
      <h1 className="title">Accedi a RAISE</h1>
      <button className="pill" onClick={() => showToast("L'accesso con Google arriverà in una prossima versione.")}>
        <img src="/img/google-g.png" alt="" />
        Accedi con Google
      </button>
      <div className="divider">Continua con Email</div>

      <form onSubmit={submit} noValidate>
        <div className="label-row">
          <label className="label" htmlFor="id">Inserisci l’email o il nickname</label>
        </div>
        <div className="field">
          <input id="id" autoComplete="username" autoCapitalize="none" value={id} onChange={(e) => setId(e.target.value)} />
        </div>

        <div className="label-row" style={{ marginTop: 54 }}>
          <label className="label" htmlFor="pw">Inserisci la password</label>
          <button type="button" className="link-grey" onClick={() => showToast('Il recupero password arriverà in una prossima versione.')}>
            Dimenticata?
          </button>
        </div>
        <div className="field">
          <input
            id="pw"
            type={show ? 'text' : 'password'}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ paddingRight: 56 }}
          />
          <button
            type="button"
            className={`eye ${show ? 'off' : ''}`}
            aria-label={show ? 'Nascondi password' : 'Mostra password'}
            onClick={() => setShow(!show)}
          >
            <img src="/img/eye.png" alt="" />
          </button>
        </div>
        {error && <p className="error">{error}</p>}

        <button className="btn" type="submit" disabled={busy}>{busy ? 'Accesso…' : 'Accedi'}</button>
      </form>

      <p className="footer-line">
        Non hai un account? <button onClick={() => nav('/registrati')}>Registrati</button>
      </p>
      {toast}
    </Screen>
  );
}
