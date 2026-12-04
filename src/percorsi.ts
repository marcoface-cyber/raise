// Percorsi reali: mezzi pubblici (Transitous / dati GTFS di Roma) e strade (OSRM su OpenStreetMap),
// passando dalla funzione Supabase "raise-percorsi".
import type { LatLng } from './geo';
import type { Luogo } from './viaggi';

const URL = import.meta.env.VITE_SUPABASE_URL as string;
const ANON = import.meta.env.VITE_SUPABASE_ANON as string;

async function chiama<T>(params: Record<string, string>, signal?: AbortSignal): Promise<T> {
  const q = new URLSearchParams(params).toString();
  let res: Response;
  try {
    res = await fetch(`${URL}/functions/v1/raise-percorsi?${q}`, {
      headers: { Authorization: `Bearer ${ANON}`, apikey: ANON },
      signal,
    });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new Error('Connessione assente. Riprova tra poco.');
  }
  const j = await res.json().catch(() => null);
  if (!res.ok) throw new Error(j?.error || 'Servizio percorsi non disponibile. Riprova tra poco.');
  return j as T;
}

const ll = (p: LatLng) => `${p.lat.toFixed(6)},${p.lng.toFixed(6)}`;

/* ---------- ricerca luoghi ---------- */

export async function cercaIndirizzi(q: string, vicino: LatLng, signal?: AbortSignal): Promise<Luogo[]> {
  const r = await chiama<(Luogo & { tipo: string })[]>({ tipo: 'cerca', q, vicino: ll(vicino) }, signal);
  const peso = (t: string) => (t === 'ADDRESS' ? 0 : t === 'PLACE' ? 1 : 2);
  return r.sort((a, b) => peso(a.tipo) - peso(b.tipo));
}

/* ---------- polyline (Google, precisione 6) ---------- */

export function decodifica(str: string, precisione = 6): [number, number][] {
  const f = 10 ** precisione;
  const out: [number, number][] = [];
  let i = 0,
    lat = 0,
    lng = 0;
  while (i < str.length) {
    for (const k of [0, 1]) {
      let b,
        shift = 0,
        result = 0;
      do {
        b = str.charCodeAt(i++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      const d = result & 1 ? ~(result >> 1) : result >> 1;
      if (k === 0) lat += d;
      else lng += d;
    }
    out.push([lat / f, lng / f]);
  }
  return out;
}

/* ---------- tipi ---------- */

export type ModoMezzo = 'piedi' | 'bus' | 'metro' | 'tram' | 'treno' | 'altro';

export type Fermata = { nome: string; ora: Date | null };

export type Tratto = {
  modo: ModoMezzo;
  linea?: string;
  colore: string;
  coloreTesto: string;
  direzione?: string;
  da: Fermata;
  a: Fermata;
  fermate: Fermata[];
  min: number;
  metri: number;
  coords: [number, number][];
  passi: string[];
};

export type Itinerario = {
  id: string;
  min: number;
  partenza: Date;
  arrivo: Date;
  tratti: Tratto[];
  avvisi: string[];
  cambi: number;
};

export type Strada = { min: number; km: number; coords: [number, number][]; passi: { testo: string; metri: number }[] };

/* ---------- mezzi pubblici ---------- */

type TLeg = {
  mode: string;
  from: { name: string; departure?: string; arrival?: string; lat: number; lon: number };
  to: { name: string; arrival?: string; departure?: string; lat: number; lon: number };
  duration: number;
  distance?: number;
  startTime: string;
  endTime: string;
  routeShortName?: string;
  displayName?: string;
  routeColor?: string;
  routeTextColor?: string;
  headsign?: string;
  intermediateStops?: { name: string; arrival?: string; departure?: string }[];
  legGeometry?: { points: string; precision: number };
  steps?: { relativeDirection: string; distance: number; streetName: string }[];
  alerts?: { headerText?: string }[];
};
type TPlan = { itineraries: { duration: number; startTime: string; endTime: string; transfers: number; legs: TLeg[] }[] };

const MODI: Record<string, ModoMezzo> = {
  WALK: 'piedi',
  BUS: 'bus',
  COACH: 'bus',
  SUBWAY: 'metro',
  METRO: 'metro',
  TRAM: 'tram',
  RAIL: 'treno',
  REGIONAL_RAIL: 'treno',
  SUBURBAN: 'treno',
  REGIONAL_FAST_RAIL: 'treno',
  HIGHSPEED_RAIL: 'treno',
  LONG_DISTANCE: 'treno',
};

const COLORI_DEF: Record<ModoMezzo, string> = {
  piedi: '#6b7280',
  bus: '#8a1c2b',
  metro: '#e27439',
  tram: '#2d8a3e',
  treno: '#1f5fae',
  altro: '#555555',
};

/** "MEA" -> "A", "MEB1" -> "B1" */
function nomeLinea(l: TLeg) {
  const n = (l.routeShortName || l.displayName || '').trim();
  const m = n.match(/^ME([A-C]1?)$/i);
  return m ? m[1].toUpperCase() : n;
}

const data = (s?: string) => (s ? new Date(s) : null);

const DIREZIONI: Record<string, string> = {
  LEFT: 'Svolta a sinistra',
  RIGHT: 'Svolta a destra',
  SLIGHTLY_LEFT: 'Tieni la sinistra',
  SLIGHTLY_RIGHT: 'Tieni la destra',
  HARD_LEFT: 'Svolta tutto a sinistra',
  HARD_RIGHT: 'Svolta tutto a destra',
  UTURN_LEFT: 'Fai inversione',
  UTURN_RIGHT: 'Fai inversione',
  CIRCLE_CLOCKWISE: 'Alla rotonda',
  CIRCLE_COUNTERCLOCKWISE: 'Alla rotonda',
  CONTINUE: 'Prosegui',
  DEPART: 'Parti',
  ELEVATOR: 'Prendi l’ascensore',
  STAIRS: 'Prendi le scale',
};

function passiAPiedi(steps: TLeg['steps'] = []): string[] {
  // unisce i pezzi consecutivi sulla stessa via
  const uniti: { dir: string; via: string; m: number }[] = [];
  for (const s of steps) {
    const via = s.streetName || '';
    const ult = uniti[uniti.length - 1];
    if (ult && (ult.via === via || (!via && s.relativeDirection === 'CONTINUE'))) ult.m += s.distance;
    else uniti.push({ dir: s.relativeDirection, via, m: s.distance });
  }
  return uniti
    .filter((u) => u.m >= 15)
    .map((u, i) => {
      const verbo = i === 0 ? 'Cammina' : DIREZIONI[u.dir] || 'Prosegui';
      return `${verbo}${u.via ? ` ${i === 0 || u.dir === 'CONTINUE' ? 'su' : 'in'} ${u.via}` : ''} per ${Math.round(u.m / 10) * 10} m`;
    });
}

export async function cercaMezzi(da: LatLng, a: LatLng, ora?: Date, signal?: AbortSignal): Promise<Itinerario[]> {
  const params: Record<string, string> = { tipo: 'mezzi', da: ll(da), a: ll(a) };
  if (ora) params.ora = ora.toISOString();
  const p = await chiama<TPlan>(params, signal);
  return (p.itineraries || [])
    .filter((it) => it.legs.some((l) => l.mode !== 'WALK'))
    .map((it, n) => {
      const avvisi = new Set<string>();
      const tratti: Tratto[] = it.legs.map((l) => {
        const modo = MODI[l.mode] ?? 'altro';
        l.alerts?.forEach((x) => x.headerText && avvisi.add(x.headerText));
        const col = l.routeColor ? `#${l.routeColor}` : COLORI_DEF[modo];
        return {
          modo,
          linea: modo === 'piedi' ? undefined : nomeLinea(l),
          colore: col,
          coloreTesto: l.routeTextColor ? `#${l.routeTextColor}` : '#ffffff',
          direzione: l.headsign ? l.headsign.replace(/\s*\(M[A-C]\)\s*$/i, '') : undefined,
          da: { nome: l.from.name === 'START' ? 'Partenza' : l.from.name, ora: data(l.startTime) },
          a: { nome: l.to.name === 'END' ? 'Arrivo' : l.to.name, ora: data(l.endTime) },
          fermate: (l.intermediateStops ?? []).map((s) => ({ nome: s.name, ora: data(s.arrival || s.departure) })),
          min: Math.max(1, Math.round(l.duration / 60)),
          metri: l.distance ?? 0,
          coords: l.legGeometry ? decodifica(l.legGeometry.points, l.legGeometry.precision) : [
            [l.from.lat, l.from.lon],
            [l.to.lat, l.to.lon],
          ],
          passi: modo === 'piedi' ? passiAPiedi(l.steps) : [],
        };
      });
      // toglie i micro-tratti a piedi (meno di 1 minuto) tra due mezzi
      const puliti = tratti.filter((t, i) => !(t.modo === 'piedi' && t.min <= 1 && i > 0 && i < tratti.length - 1 && t.metri < 60));
      return {
        id: `it${n}-${it.startTime}`,
        min: Math.round(it.duration / 60),
        partenza: new Date(it.startTime),
        arrivo: new Date(it.endTime),
        tratti: puliti,
        avvisi: [...avvisi],
        cambi: it.transfers,
      };
    });
}

/* ---------- auto / piedi / bici ---------- */

type OStep = { distance: number; name: string; maneuver: { type: string; modifier?: string; exit?: number } };
type ORoute = { routes: { duration: number; distance: number; geometry: string; legs: { steps: OStep[] }[] }[] };

const MOD: Record<string, string> = {
  left: 'a sinistra',
  right: 'a destra',
  'slight left': 'leggermente a sinistra',
  'slight right': 'leggermente a destra',
  'sharp left': 'tutto a sinistra',
  'sharp right': 'tutto a destra',
  straight: 'dritto',
  uturn: 'con un’inversione',
};

function istruzione(s: OStep, modo: 'auto' | 'piedi' | 'bici') {
  const m = s.maneuver;
  const via = s.name ? ` ${s.name}` : '';
  const dir = m.modifier ? MOD[m.modifier] ?? '' : '';
  switch (m.type) {
    case 'depart':
      return `${modo === 'auto' ? 'Parti' : modo === 'bici' ? 'Pedala' : 'Cammina'}${via ? ` su${via}` : ''}`;
    case 'arrive':
      return 'Sei arrivato a destinazione';
    case 'roundabout':
    case 'rotary':
      return `Alla rotonda prendi la ${m.exit ?? 1}ª uscita${via ? ` verso${via}` : ''}`;
    case 'exit roundabout':
    case 'exit rotary':
      return `Esci dalla rotonda${via ? ` su${via}` : ''}`;
    case 'merge':
      return `Immettiti${via ? ` su${via}` : ''}`;
    case 'on ramp':
      return `Prendi la rampa${via ? ` per${via}` : ''}`;
    case 'off ramp':
      return `Prendi l’uscita${via ? ` verso${via}` : ''}`;
    case 'fork':
      return `Al bivio tieni ${dir || 'la direzione'}${via ? ` su${via}` : ''}`;
    case 'end of road':
      return `In fondo alla strada svolta ${dir}${via ? ` in${via}` : ''}`;
    case 'continue':
    case 'new name':
      return `Prosegui${dir && dir !== 'dritto' ? ` ${dir}` : ''}${via ? ` su${via}` : ''}`;
    default:
      if (m.modifier === 'straight') return `Prosegui dritto${via ? ` su${via}` : ''}`;
      return `Svolta ${dir}${via ? ` in${via}` : ''}`;
  }
}

export async function cercaStrada(modo: 'auto' | 'piedi' | 'bici', da: LatLng, a: LatLng, signal?: AbortSignal): Promise<Strada> {
  const r = await chiama<ORoute>({ tipo: modo, da: ll(da), a: ll(a) }, signal);
  const rt = r.routes?.[0];
  if (!rt) throw new Error('Nessun percorso trovato.');
  const passi = rt.legs[0].steps
    .filter((s) => s.distance > 0 || s.maneuver.type === 'arrive')
    .map((s) => ({ testo: istruzione(s, modo), metri: s.distance }));
  // velocità medie più realistiche per Roma (OSRM è ottimista in città)
  const k = modo === 'auto' ? 1.35 : 1;
  return { min: Math.max(1, Math.round((rt.duration * k) / 60)), km: rt.distance / 1000, coords: decodifica(rt.geometry, 6), passi };
}

export const oraIT = (d: Date | null) =>
  d ? d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Rome' }) : '';

export function durataIT(min: number) {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${m}` : `${h} h`;
}
