// Account RAISE salvati su Supabase (tabelle raise_users / raise_sessions).
// Il browser tiene solo un "gettone" di sessione.

export type User = { nickname: string; email: string };
type Session = User & { token: string };

const URL = import.meta.env.VITE_SUPABASE_URL as string;
const KEY = import.meta.env.VITE_SUPABASE_KEY as string;
const SESSION = 'raise.session';

async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${URL}/rest/v1/rpc/${fn}`, {
      method: 'POST',
      headers: { apikey: KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
    });
  } catch {
    throw new Error('Connessione assente. Riprova tra poco.');
  }
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw new Error(data?.message || 'Qualcosa è andato storto. Riprova.');
  return data as T;
}

function save(s: Session | null) {
  try {
    if (s) localStorage.setItem(SESSION, JSON.stringify(s));
    else localStorage.removeItem(SESSION);
  } catch {
    /* archiviazione non disponibile */
  }
}

function session(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

export function currentUser(): User | null {
  return session();
}

export async function register(d: { nickname: string; email: string; password: string }) {
  const s = await rpc<Session>('raise_register', {
    p_nickname: d.nickname,
    p_email: d.email,
    p_password: d.password,
  });
  save(s);
  return s;
}

export async function login(id: string, password: string) {
  if (!id.trim() || !password) throw new Error('Inserisci email o nickname e password.');
  const s = await rpc<Session>('raise_login', { p_id: id, p_password: password });
  save(s);
  return s;
}

/** Controlla che la sessione salvata sia ancora valida. */
export async function verify(): Promise<boolean> {
  const s = session();
  if (!s) return false;
  try {
    const me = await rpc<Session | null>('raise_me', { p_token: s.token });
    if (!me) {
      save(null);
      return false;
    }
    save(me);
    return true;
  } catch {
    return true; // offline: lascia entrare
  }
}

export async function logout() {
  const s = session();
  save(null);
  if (s) rpc('raise_logout', { p_token: s.token }).catch(() => {});
}

export type Sblocco = { tipo: 'bagno' | 'nasone'; id: string | number; nome: string | null; lat: number; lng: number; secondi: number };

/** Sblocca un bagno o attiva un nasone con il codice (o il testo del QR). */
export async function sblocca(codice: string): Promise<Sblocco> {
  const s = session();
  if (!s) throw new Error('Accedi di nuovo per continuare.');
  return rpc<Sblocco>('raise_sblocca', { p_token: s.token, p_codice: codice });
}

// ---------- Biglietti ----------

export type Biglietto = {
  id: string;
  tipo: string;
  nome: string;
  prezzo: number;
  durata_min: number;
  acquistato_il: string;
  convalidato_il: string | null;
};

function token() {
  const s = session();
  if (!s) throw new Error('Accedi di nuovo per continuare.');
  return s.token;
}

export function compra(tipo: string, quantita: number) {
  return rpc<{ quantita: number; totale: number }>('raise_compra', { p_token: token(), p_tipo: tipo, p_quantita: quantita });
}

export function mieiBiglietti() {
  return rpc<Biglietto[]>('raise_miei_biglietti', { p_token: token() });
}

export function convalida(id: string) {
  return rpc<{ id: string; convalidato_il: string }>('raise_convalida', { p_token: token(), p_id: id });
}

// ---------- Segnalazioni rifiuti ----------

export type Segnalazione = {
  id: string;
  tipo: 'pieno' | 'rotto' | 'abbandonati' | 'altro';
  nota: string | null;
  lat: number;
  lng: number;
  creata: string;
  mia: boolean;
  foto: boolean;
  stato: 'inviata' | 'presa in carico' | 'risolta';
};

export function segnala(d: { tipo: string; nota: string; lat: number; lng: number; foto: string | null }) {
  return rpc<{ id: string }>('raise_segnala', { p_token: token(), p_tipo: d.tipo, p_nota: d.nota, p_lat: d.lat, p_lng: d.lng, p_foto: d.foto });
}

export function segnalazioniRecenti() {
  const s = session();
  return rpc<Segnalazione[]>('raise_segnalazioni_recenti', { p_token: s?.token ?? '00000000-0000-0000-0000-000000000000' });
}

export function fotoSegnalazione(id: string) {
  return rpc<string | null>('raise_segnalazione_foto', { p_id: id });
}
