import { useEffect, useState } from 'react';

const URL = import.meta.env.VITE_SUPABASE_URL as string;
const KEY = import.meta.env.VITE_SUPABASE_KEY as string;

export type LatLng = { lat: number; lng: number };
export type Nasone = LatLng & { id: number; tipo: string; nome: string | null };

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

const CACHE = 'raise.nasoni.v1';
let memo: Nasone[] | null = null;

export async function caricaNasoni(): Promise<Nasone[]> {
  if (memo) return memo;
  try {
    const raw = localStorage.getItem(CACHE);
    if (raw) {
      const { t, d } = JSON.parse(raw);
      if (Date.now() - t < 7 * 864e5) return (memo = d);
    }
  } catch {
    /* niente cache */
  }
  const res = await fetch(`${URL}/rest/v1/rpc/raise_nasoni_tutti`, {
    method: 'POST',
    headers: { apikey: KEY, 'Content-Type': 'application/json' },
    body: '{}',
  });
  if (!res.ok) throw new Error('Non riesco a caricare i nasoni. Riprova tra poco.');
  const rows: [number, number, number, string | null, string | null][] = await res.json();
  memo = rows.map(([id, lat, lng, tipo, nome]) => ({ id, lat: +lat, lng: +lng, tipo: tipo || '', nome }));
  try {
    localStorage.setItem(CACHE, JSON.stringify({ t: Date.now(), d: memo }));
  } catch {
    /* spazio pieno */
  }
  return memo;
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
