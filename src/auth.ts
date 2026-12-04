// Account RAISE salvati su Supabase (tabelle raise_users / raise_sessions).
// Il browser tiene solo un "gettone" di sessione.

export type User = { nome: string; nickname: string; email: string };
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

export async function register(d: { nome: string; nickname: string; email: string; password: string }) {
  const s = await rpc<Session>('raise_register', {
    p_nome: d.nome,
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
