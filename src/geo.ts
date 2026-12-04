import { useEffect, useMemo, useState } from 'react';

const URL = import.meta.env.VITE_SUPABASE_URL as string;
const KEY = import.meta.env.VITE_SUPABASE_KEY as string;

export type LatLng = { lat: number; lng: number };
export type Nasone = LatLng & { id: number; tipo: string; nome: string | null };
export type Bagno = LatLng & {
  id: string;
  nome: string | null;
  aPagamento: boolean | null;
  accessibile: string | null;
  orari: string | null;
  codice: string;
};

export type Cassonetto = LatLng & { id: string; centro: boolean; nome: string | null; materiali: string[] };

/** Un punto sulla mappa. */
export type Punto = LatLng & { key: string; kind: 'nasone' | 'bagno' | 'cassonetto' | 'centro' | 'segnalazione'; colore?: string };

/** Centro di Roma (Piazza Venezia), usato se la posizione non è disponibile. */
export const ROMA: LatLng = { lat: 41.8959, lng: 12.4823 };

const TIPI: Record<string, string> = {
  nasone: 'Nasone',
  roman_wolf: 'Lupetta',
  bottle_refill: 'Ricarica borracce',
  stone_block: 'Fontanella in pietra',
  bubbler: 'Fontanella a getto',
  water_tap: 'Rubinetto',
};

export function etichetta(n: Nasone) {
  return n.nome || TIPI[n.tipo] || 'Fontanella';
}

export function etichettaBagno(b: Bagno) {
  return b.nome || 'Bagno pubblico';
}

export const codiceNasone = (n: Nasone) => `N${n.id}`;
export const qrNasone = (n: Nasone) => `RAISE:NASONE:N${n.id}`;
export const qrBagno = (b: Bagno) => `RAISE:BAGNO:${b.codice}`;

async function rpc<T>(fn: string): Promise<T> {
  const res = await fetch(`${URL}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: { apikey: KEY, 'Content-Type': 'application/json' },
    body: '{}',
  });
  if (!res.ok) throw new Error('Non riesco a caricare i dati. Riprova tra poco.');
  return res.json();
}

function cached<T>(key: string, load: () => Promise<T>): () => Promise<T> {
  let memo: T | null = null;
  return async () => {
    if (memo) return memo;
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const { t, d } = JSON.parse(raw);
        if (Date.now() - t < 7 * 864e5) return (memo = d as T);
      }
    } catch {
      /* niente cache */
    }
    memo = await load();
    try {
      localStorage.setItem(key, JSON.stringify({ t: Date.now(), d: memo }));
    } catch {
      /* spazio pieno */
    }
    return memo;
  };
}

export const caricaNasoni = cached('raise.nasoni.v1', async () => {
  const rows = await rpc<[number, number, number, string | null, string | null][]>('raise_nasoni_tutti');
  return rows.map(([id, lat, lng, tipo, nome]): Nasone => ({ id, lat: +lat, lng: +lng, tipo: tipo || '', nome }));
});

export const caricaBagni = cached('raise.bagni.v1', async () => {
  const rows = await rpc<[string, number, number, string | null, boolean | null, string | null, string | null, string][]>(
    'raise_bagni_tutti',
  );
  return rows.map(
    ([id, lat, lng, nome, aPagamento, accessibile, orari, codice]): Bagno => ({
      id,
      lat: +lat,
      lng: +lng,
      nome,
      aPagamento,
      accessibile,
      orari,
      codice,
    }),
  );
});

export const caricaCassonetti = cached('raise.cassonetti.v1', async () => {
  const rows = await rpc<[string, number, number, boolean, string | null, string[]][]>('raise_cassonetti_tutti');
  return rows.map(([id, lat, lng, centro, nome, materiali]): Cassonetto => ({ id, lat: +lat, lng: +lng, centro, nome, materiali: materiali || [] }));
});

/** Carica una lista (nasoni o bagni) una volta sola. */
export function useDati<T>(load: () => Promise<T[]>, attivo = true): [T[], string] {
  const [dati, setDati] = useState<T[]>([]);
  const [errore, setErrore] = useState('');
  useEffect(() => {
    if (!attivo) return;
    load().then(setDati, (e: Error) => setErrore(e.message));
  }, [load, attivo]);
  return [dati, errore];
}

/** Distanza in metri. */
export function distanza(a: LatLng, b: LatLng) {
  const R = 6371e3;
  const r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r;
  const dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Ordina per distanza dal punto di riferimento. */
export function useOrdinati<T extends LatLng>(lista: T[], rif: LatLng) {
  return useMemo(
    () => lista.map((x) => ({ ...x, dist: distanza(rif, x) })).sort((a, b) => a.dist - b.dist),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lista, Math.round(rif.lat * 2000), Math.round(rif.lng * 2000)],
  );
}

export function formatDist(m: number) {
  return m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1).replace('.', ',')} km`;
}

/** Minuti a piedi (circa 4,8 km/h). */
export function minutiAPiedi(m: number) {
  return Math.max(1, Math.round(m / 80));
}

export function linkIndicazioni(p: LatLng) {
  return `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}&travelmode=walking`;
}

export type Posizione =
  | { stato: 'attesa' }
  | { stato: 'ok'; pos: LatLng; fuoriRoma: boolean }
  | { stato: 'negata' | 'errore' };

/** Segue la posizione dell'utente. */
export function usePosizione(): [Posizione, () => void] {
  const [p, setP] = useState<Posizione>({ stato: 'attesa' });
  const [tentativo, setTentativo] = useState(0);

  useEffect(() => {
    if (!('geolocation' in navigator)) {
      setP({ stato: 'errore' });
      return;
    }
    const id = navigator.geolocation.watchPosition(
      (g) => {
        const pos = { lat: g.coords.latitude, lng: g.coords.longitude };
        setP({ stato: 'ok', pos, fuoriRoma: distanza(pos, ROMA) > 35000 });
      },
      (e) => setP({ stato: e.code === e.PERMISSION_DENIED ? 'negata' : 'errore' }),
      { enableHighAccuracy: true, maximumAge: 15000, timeout: 15000 },
    );
    return () => navigator.geolocation.clearWatch(id);
  }, [tentativo]);

  return [p, () => setTentativo((t) => t + 1)];
}

/** Posizione + centro della mappa, condivisi da tutte le pagine con la mappa. */
export function useMappaPos() {
  const [posizione, riprova] = usePosizione();
  const [centro, setCentro] = useState<LatLng>(ROMA);
  const [ricentra, setRicentra] = useState(0);
  const [agganciato, setAgganciato] = useState(false);
  const utente = posizione.stato === 'ok' && !posizione.fuoriRoma ? posizione.pos : null;

  useEffect(() => {
    if (utente && !agganciato) {
      setCentro(utente);
      setAgganciato(true);
    }
  }, [utente, agganciato]);

  function vaiAMe() {
    if (utente) {
      setCentro(utente);
      setRicentra((r) => r + 1);
    } else riprova();
  }

  return { posizione, utente, rif: utente ?? ROMA, centro, ricentra, vaiAMe, riprova };
}
