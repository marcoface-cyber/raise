import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { register } from '../auth';
import { BackButton, Screen, useToast } from '../ui';

export default function Register() {
  const nav = useNavigate();
  const [toast, showToast] = useToast();
  const [form, setForm] = useState({ nome: '', nickname: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value });

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await register(form);
      nav('/home', { replace: true });
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <Screen className="auth register">
      <BackButton to="/" />
      <h1 className="title">Registrati a RAISE</h1>
      <button className="pill" onClick={() => showToast('La registrazione con Google arriverà in una prossima versione.')}>
        <img src="/img/google-g.png" alt="" />
        Registrati con Google
      </button>
      <div className="divider">Continua con Email</div>

      <form onSubmit={submit} noValidate>
        <div className="field">
          <input placeholder="Inserisci il nome" autoComplete="given-name" value={form.nome} onChange={set('nome')} />
        </div>
        <div className="field">
          <input placeholder="Inserisci il nickname" autoComplete="username" autoCapitalize="none" value={form.nickname} onChange={set('nickname')} />
        </div>
        <div className="field">
          <input type="email" placeholder="Inserisci l’email" autoComplete="email" autoCapitalize="none" value={form.email} onChange={set('email')} />
        </div>
        <div className="field">
          <input type="password" placeholder="Inserisci la password" autoComplete="new-password" value={form.password} onChange={set('password')} />
        </div>
        <button className="btn" type="submit" disabled={busy}>{busy ? 'Creo l’account…' : 'Crea Account'}</button>
      </form>
      {error && <p className="error">{error}</p>}

      <p className="footer-line">
        Hai già un account? <button onClick={() => nav('/accedi')}>Accedi</button>
      </p>
      {toast}
    </Screen>
  );
}
