// Guida alla raccolta differenziata a Roma (colori AMA: plastica e metalli giallo,
// carta blu, vetro verde, organico marrone, indifferenziato grigio).

export type BidoneId = 'plastica' | 'carta' | 'vetro' | 'organico' | 'indiff' | 'centro' | 'speciale';

export const BIDONI: Record<BidoneId, { nome: string; colore: string; testo: string; esempi: string }> = {
  plastica: { nome: 'Plastica e metalli', colore: '#f2c230', testo: '#1d1d1d', esempi: 'Bottiglie, flaconi, vaschette, lattine, scatolette, tappi' },
  carta: { nome: 'Carta e cartone', colore: '#2f6fd6', testo: '#fff', esempi: 'Giornali, scatole, cartoni del latte, sacchetti di carta' },
  vetro: { nome: 'Vetro', colore: '#2e9e4f', testo: '#fff', esempi: 'Bottiglie, barattoli e vasetti di vetro (senza tappo)' },
  organico: { nome: 'Organico', colore: '#8a5a2b', testo: '#fff', esempi: 'Avanzi di cibo, fondi di caffè, gusci, tovaglioli sporchi' },
  indiff: { nome: 'Indifferenziato', colore: '#8c8c8c', testo: '#fff', esempi: 'Tutto ciò che non si può riciclare' },
  centro: { nome: 'Centro di raccolta', colore: '#6b4bd6', testo: '#fff', esempi: 'Ingombranti, elettronica, oli, vernici' },
  speciale: { nome: 'Contenitori speciali', colore: '#d93b3b', testo: '#fff', esempi: 'Pile nei negozi, farmaci in farmacia' },
};

type Voce = { nome: string; bidone: BidoneId; nota?: string; alias?: string[] };

export const VOCI: Voce[] = [
  { nome: 'Bottiglia di plastica', bidone: 'plastica', nota: 'Schiacciala e rimetti il tappo.', alias: ['bottiglia acqua', 'pet'] },
  { nome: 'Lattina', bidone: 'plastica', alias: ['alluminio', 'coca cola', 'birra lattina'] },
  { nome: 'Scatoletta del tonno', bidone: 'plastica', nota: 'Svuotala bene.', alias: ['barattolo metallo', 'latta'] },
  { nome: 'Vaschetta di plastica', bidone: 'plastica', alias: ['vaschetta', 'contenitore plastica', 'polistirolo alimenti'] },
  { nome: 'Flacone del detersivo', bidone: 'plastica', alias: ['shampoo', 'bagnoschiuma', 'flacone'] },
  { nome: 'Sacchetto di plastica', bidone: 'plastica', alias: ['busta plastica', 'pellicola', 'cellophane'] },
  { nome: 'Carta stagnola', bidone: 'plastica', nota: 'Pulita e appallottolata.', alias: ['alluminio da cucina', 'stagnola'] },
  { nome: 'Tappo di metallo', bidone: 'plastica', alias: ['tappo corona', 'tappo barattolo'] },
  { nome: 'Piatti e bicchieri di plastica', bidone: 'plastica', nota: 'Solo se puliti da avanzi.', alias: ['bicchiere plastica', 'piatto plastica'] },
  { nome: 'Vasetto dello yogurt', bidone: 'plastica', alias: ['yogurt'] },
  { nome: 'Bomboletta spray vuota', bidone: 'plastica', nota: 'Solo se vuota e non tossica.', alias: ['deodorante spray', 'spray'] },

  { nome: 'Giornale', bidone: 'carta', alias: ['quotidiano', 'rivista', 'volantino'] },
  { nome: 'Scatola di cartone', bidone: 'carta', nota: 'Piegala per occupare meno spazio.', alias: ['cartone', 'pacco amazon', 'scatola'] },
  { nome: 'Cartone del latte', bidone: 'carta', nota: 'A Roma i cartoni per bevande vanno con la carta.', alias: ['tetrapak', 'brick', 'succo di frutta'] },
  { nome: 'Quaderno', bidone: 'carta', nota: 'Togli le spirali di metallo.', alias: ['fogli', 'libro', 'carta da stampante'] },
  { nome: 'Sacchetto di carta', bidone: 'carta', alias: ['busta di carta'] },
  { nome: 'Rotolo della carta igienica', bidone: 'carta', alias: ['rotolo cartone'] },
  { nome: 'Cartone della pizza', bidone: 'carta', nota: 'Solo le parti pulite; quelle unte vanno nell’organico.', alias: ['pizza'] },

  { nome: 'Bottiglia di vetro', bidone: 'vetro', nota: 'Senza tappo.', alias: ['vino', 'birra bottiglia', 'olio bottiglia'] },
  { nome: 'Barattolo di vetro', bidone: 'vetro', alias: ['vasetto vetro', 'marmellata'] },
  { nome: 'Bicchiere rotto', bidone: 'indiff', nota: 'Il vetro dei bicchieri non va con le bottiglie.', alias: ['cristallo'] },
  { nome: 'Specchio', bidone: 'indiff', nota: 'Se grande, portalo al centro di raccolta.' },
  { nome: 'Ceramica', bidone: 'indiff', nota: 'Piatti e tazze rotti: se tanti, al centro di raccolta.', alias: ['tazza', 'piatto rotto', 'porcellana'] },

  { nome: 'Avanzi di cibo', bidone: 'organico', alias: ['cibo', 'resti', 'pasta', 'carne', 'pesce'] },
  { nome: 'Bucce di frutta', bidone: 'organico', alias: ['banana', 'mela', 'arancia', 'frutta', 'verdura'] },
  { nome: 'Fondi di caffè', bidone: 'organico', alias: ['caffè', 'tè', 'tisana', 'bustina tè'] },
  { nome: 'Gusci d’uovo', bidone: 'organico', alias: ['uovo'] },
  { nome: 'Tovagliolo di carta sporco', bidone: 'organico', alias: ['scottex', 'carta assorbente', 'fazzoletto di carta'] },
  { nome: 'Fiori e piante', bidone: 'organico', alias: ['foglie', 'erba'] },
  { nome: 'Tappo di sughero', bidone: 'organico', alias: ['sughero'] },

  { nome: 'Capsula del caffè', bidone: 'indiff', nota: 'Se è in alluminio e svuotata può andare nella plastica e metalli.', alias: ['cialda', 'nespresso'] },
  { nome: 'Scontrino', bidone: 'indiff', nota: 'È carta termica: non si ricicla.' },
  { nome: 'Spazzolino', bidone: 'indiff', alias: ['spazzolino da denti'] },
  { nome: 'Pannolino', bidone: 'indiff', alias: ['assorbenti'] },
  { nome: 'Mozzicone di sigaretta', bidone: 'indiff', nota: 'Mai per terra!', alias: ['sigaretta', 'cicca'] },
  { nome: 'Penna', bidone: 'indiff', alias: ['pennarello', 'matita'] },
  { nome: 'Gomma da masticare', bidone: 'indiff', alias: ['chewing gum', 'gomma'] },
  { nome: 'Carta forno', bidone: 'indiff', alias: ['carta da forno', 'carta oleata'] },
  { nome: 'Giocattolo di plastica', bidone: 'indiff', nota: 'Non è un imballaggio: non va nella plastica.', alias: ['giocattolo'] },

  { nome: 'Pile', bidone: 'speciale', nota: 'Negli appositi contenitori nei negozi o al centro di raccolta.', alias: ['batteria', 'batterie', 'pila'] },
  { nome: 'Farmaci scaduti', bidone: 'speciale', nota: 'Nei contenitori davanti alle farmacie.', alias: ['medicine', 'pillole', 'farmaco'] },

  { nome: 'Telefono vecchio', bidone: 'centro', nota: 'È un rifiuto elettronico (RAEE).', alias: ['cellulare', 'smartphone', 'caricabatterie', 'cavo'] },
  { nome: 'Lampadina', bidone: 'centro', nota: 'Quelle a basso consumo e LED sono RAEE.', alias: ['neon', 'led'] },
  { nome: 'Olio di frittura', bidone: 'centro', nota: 'Mai nel lavandino: raccoglilo in una bottiglia.', alias: ['olio esausto', 'olio'] },
  { nome: 'Materasso', bidone: 'centro', nota: 'Ingombrante: centro di raccolta o ritiro AMA.', alias: ['divano', 'mobile', 'armadio', 'sedia', 'ingombrante'] },
  { nome: 'Vernice', bidone: 'centro', alias: ['solventi', 'colla'] },
  { nome: 'Elettrodomestico', bidone: 'centro', alias: ['frigorifero', 'lavatrice', 'televisore', 'computer', 'tv'] },
];

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’']/g, ' ');

export function cercaRifiuto(q: string): Voce[] {
  const t = norm(q.trim());
  if (t.length < 2) return [];
  const parole = t.split(/\s+/);
  return VOCI.map((v) => {
    const testi = [v.nome, ...(v.alias ?? [])].map(norm);
    let punti = 0;
    for (const x of testi) {
      if (x === t) punti = Math.max(punti, 100);
      else if (x.startsWith(t)) punti = Math.max(punti, 60);
      else if (parole.every((p) => x.includes(p))) punti = Math.max(punti, 40);
      else if (parole.some((p) => p.length > 2 && x.includes(p))) punti = Math.max(punti, 10);
    }
    return { v, punti };
  })
    .filter((x) => x.punti > 0)
    .sort((a, b) => b.punti - a.punti)
    .slice(0, 6)
    .map((x) => x.v);
}

/** Livello di riempimento simulato (0-100), come se ogni cassonetto avesse un sensore. */
export function livello(id: string, ora = new Date()) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const base = h % 45;
  const velocita = 2 + ((h >> 5) % 5); // % all'ora
  const ore = ((ora.getHours() + 24 - 6) % 24) + ora.getMinutes() / 60; // svuotati alle 6
  return Math.min(100, Math.round(base + ore * velocita));
}

export function coloreLivello(l: number) {
  return l >= 80 ? '#d93b3b' : l >= 50 ? '#f2a630' : '#3aa655';
}

export const MATERIALI: Record<string, string> = {
  glass_bottles: 'Vetro',
  glass: 'Vetro',
  paper: 'Carta',
  cardboard: 'Cartone',
  plastic: 'Plastica',
  plastic_packaging: 'Plastica',
  plastic_bottles: 'Plastica',
  cans: 'Lattine',
  scrap_metal: 'Metalli',
  organic: 'Organico',
  clothes: 'Vestiti',
  shoes: 'Scarpe',
  batteries: 'Pile',
  small_appliances: 'Elettronica',
  electrical_appliances: 'Elettronica',
  waste: 'Indifferenziato',
  cooking_oil: 'Olio',
  green_waste: 'Sfalci',
};

export function materiali(m: string[]) {
  return [...new Set(m.map((x) => MATERIALI[x]).filter(Boolean))];
}

export const TIPI_SEGNALAZIONE = [
  { id: 'pieno', nome: 'Cassonetto pieno' },
  { id: 'rotto', nome: 'Cassonetto rotto' },
  { id: 'abbandonati', nome: 'Rifiuti abbandonati' },
  { id: 'altro', nome: 'Altro' },
] as const;
