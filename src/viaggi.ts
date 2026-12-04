import { distanza, type LatLng } from './geo';

export type Luogo = LatLng & { nome: string; sotto?: string };

/** Mete veloci per la presentazione (coordinate reali). */
export const METE: Luogo[] = [
  { nome: 'Colosseo', sotto: 'Piazza del Colosseo', lat: 41.8902, lng: 12.4922 },
  { nome: 'Stazione Termini', sotto: 'Piazza dei Cinquecento', lat: 41.9009, lng: 12.5013 },
  { nome: 'San Pietro', sotto: 'Città del Vaticano', lat: 41.9022, lng: 12.4568 },
  { nome: 'Trastevere', sotto: 'Piazza di Santa Maria', lat: 41.8894, lng: 12.4699 },
  { nome: 'Fontana di Trevi', sotto: 'Piazza di Trevi', lat: 41.9009, lng: 12.4833 },
  { nome: 'Aeroporto di Fiumicino', sotto: 'Fiumicino (FCO)', lat: 41.7999, lng: 12.2462 },
];

const BBOX = '12.23,41.65,12.86,42.05';

/** Cerca indirizzi e luoghi a Roma (Photon / OpenStreetMap). */
export async function cercaLuoghi(q: string, vicino: LatLng, signal?: AbortSignal): Promise<Luogo[]> {
  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=6&lat=${vicino.lat}&lon=${vicino.lng}&bbox=${BBOX}`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error('Ricerca non disponibile');
  const data = await res.json();
  type F = { geometry: { coordinates: [number, number] }; properties: Record<string, string> };
  const visti = new Set<string>();
  return (data.features as F[])
    .map((f) => {
      const p = f.properties;
      const via = [p.street, p.housenumber].filter(Boolean).join(' ');
      const nome = p.name || via || p.district || p.city || 'Luogo';
      const sotto = [p.name ? via : '', p.district || p.locality, p.city && p.city !== 'Roma' ? p.city : '']
        .filter(Boolean)
        .join(', ');
      return { nome, sotto: sotto || 'Roma', lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0] };
    })
    .filter((l) => {
      const k = `${l.nome}|${l.sotto}`;
      if (visti.has(k)) return false;
      visti.add(k);
      return true;
    });
}

export type Modo = 'piedi' | 'bus' | 'metro' | 'tram' | 'treno' | 'taxi' | 'bici';
export type Tratto = { modo: Modo; min: number; nota?: string };
export type Percorso = {
  id: string;
  titolo: string;
  tratti: Tratto[];
  durata: number; // minuti
  partenza: Date;
  arrivo: Date;
  prezzo: number; // euro
  biglietto?: string; // tipo nel listino
  attesa?: string;
};

const piu = (d: Date, min: number) => new Date(d.getTime() + min * 60000);
const r = (x: number) => Math.max(1, Math.round(x));

/**
 * Stima dei percorsi tra due punti (simulazione per la presentazione):
 * tempi calcolati dalla distanza con velocità medie realistiche per Roma.
 */
export function stimaPercorsi(da: LatLng, a: LatLng, ora = new Date()): { taxi: Percorso; percorsi: Percorso[] } {
  const km = distanza(da, a) / 1000;
  const strada = km * 1.3; // le strade non sono in linea d'aria
  const out: Percorso[] = [];

  // Metro + bus
  if (km > 1.8) {
    const t: Tratto[] = [
      { modo: 'piedi', min: r(4 + km * 0.15) },
      { modo: 'metro', min: r((strada * 0.65) / 32 * 60) },
      { modo: 'bus', min: r((strada * 0.35) / 14 * 60) },
      { modo: 'piedi', min: r(3) },
    ];
    const attesa = 3 + ((ora.getMinutes() * 7) % 5);
    const durata = t.reduce((s, x) => s + x.min, 0) + attesa + 4;
    const partenza = piu(ora, t[0].min + attesa);
    out.push({ id: 'metro', titolo: 'Metro e bus', tratti: t, durata, partenza, arrivo: piu(ora, durata), prezzo: 1.5, biglietto: 'BIT', attesa: `Metro ogni 4 min` });
  }

  // Solo bus
  if (km > 0.7) {
    const t: Tratto[] = [
      { modo: 'piedi', min: r(3 + km * 0.1) },
      { modo: 'bus', min: r((strada * 1.05) / 13 * 60) },
      { modo: 'piedi', min: 2 },
    ];
    const attesa = 4 + ((ora.getMinutes() * 3) % 8);
    const durata = t.reduce((s, x) => s + x.min, 0) + attesa;
    const partenza = piu(ora, t[0].min + attesa);
    out.push({ id: 'bus', titolo: 'Bus', tratti: t, durata, partenza, arrivo: piu(ora, durata), prezzo: 1.5, biglietto: 'BIT', attesa: 'Bus ogni 10 min' });
  }

  // Tram + bus (percorsi medi)
  if (km > 2.5 && km < 14) {
    const t: Tratto[] = [
      { modo: 'piedi', min: r(5) },
      { modo: 'tram', min: r((strada * 0.5) / 15 * 60) },
      { modo: 'bus', min: r((strada * 0.5) / 14 * 60) },
      { modo: 'piedi', min: r(2) },
    ];
    const attesa = 5 + ((ora.getMinutes() * 5) % 6);
    const durata = t.reduce((s, x) => s + x.min, 0) + attesa + 3;
    out.push({ id: 'tram', titolo: 'Tram e bus', tratti: t, durata, partenza: piu(ora, 5 + attesa), arrivo: piu(ora, durata), prezzo: 1.5, biglietto: 'BIT', attesa: 'Tram ogni 8 min' });
  }

  // A piedi
  if (km < 4) {
    const min = r((strada / 4.8) * 60);
    out.push({ id: 'piedi', titolo: 'A piedi', tratti: [{ modo: 'piedi', min }], durata: min, partenza: ora, arrivo: piu(ora, min), prezzo: 0 });
  }

  out.sort((x, y) => x.durata - y.durata);

  // Taxi
  const arrivoTaxi = 3 + ((ora.getMinutes() * 11) % 5);
  const minTaxi = r((strada / 22) * 60);
  const taxi: Percorso = {
    id: 'taxi',
    titolo: 'Taxi',
    tratti: [{ modo: 'taxi', min: minTaxi }],
    durata: minTaxi + arrivoTaxi,
    partenza: piu(ora, arrivoTaxi),
    arrivo: piu(ora, minTaxi + arrivoTaxi),
    prezzo: Math.round((3.5 + strada * 1.3) * 2) / 2,
    attesa: `Arriva in ${arrivoTaxi} min`,
  };

  return { taxi, percorsi: out };
}

export const ora = (d: Date) => d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
export const euro = (x: number) => x.toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });
