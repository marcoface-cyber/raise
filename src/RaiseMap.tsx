import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { LatLng, Punto } from './geo';

type Props = {
  punti: Punto[];
  utente: LatLng | null;
  centro: LatLng;
  selezionato: string | null;
  onSeleziona: (key: string | null) => void;
  /** incrementalo per ricentrare sull'utente */
  ricentra?: number;
  /** chiamata quando la mappa si sposta (centro attuale) */
  onMove?: (c: LatLng) => void;
};

const COLORI: Record<Punto['kind'], string> = {
  nasone: '#007d77',
  bagno: '#c9822b',
  cassonetto: '#3aa655',
  centro: '#6b4bd6',
  segnalazione: '#111111',
};
const RAGGI: Record<Punto['kind'], number> = { nasone: 6, bagno: 7, cassonetto: 6, centro: 9, segnalazione: 8 };
type Info = { k: Punto['kind']; col: string };
const stile = ({ k, col }: Info) => ({ radius: RAGGI[k], color: '#fff5e2', weight: 2, fillColor: col, fillOpacity: 1 });
const stileSel = ({ col }: Info) => ({ radius: 11, color: '#000', weight: 3, fillColor: col, fillOpacity: 1 });

export default function RaiseMap({ punti, utente, centro, selezionato, onSeleziona, ricentra = 0, onMove }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const markers = useRef(new Map<string, { c: L.CircleMarker; i: Info }>());
  const me = useRef<L.Marker | null>(null);
  const onSel = useRef(onSeleziona);
  onSel.current = onSeleziona;
  const onMv = useRef(onMove);
  onMv.current = onMove;

  // crea la mappa
  useEffect(() => {
    if (!box.current) return;
    const m = L.map(box.current, {
      center: [centro.lat, centro.lng],
      zoom: 15,
      zoomControl: false,
      preferCanvas: true,
    });
    // Mappa di OpenStreetMap: gratuita, non serve nessuna chiave API
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(m);
    m.attributionControl.setPrefix(false);
    m.on('click', () => onSel.current(null));
    m.on('moveend', () => {
      const c = m.getCenter();
      onMv.current?.({ lat: c.lat, lng: c.lng });
    });
    layer.current = L.layerGroup().addTo(m);
    map.current = m;
    const ro = new ResizeObserver(() => m.invalidateSize());
    ro.observe(box.current);
    return () => {
      ro.disconnect();
      m.remove();
      map.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // punti (i bagni sopra ai nasoni)
  useEffect(() => {
    const g = layer.current;
    if (!g) return;
    g.clearLayers();
    markers.current.clear();
    const peso = { nasone: 0, cassonetto: 1, bagno: 2, centro: 3, segnalazione: 4 };
    const ordine = [...punti].sort((a, b) => peso[a.kind] - peso[b.kind]);
    for (const p of ordine) {
      const i: Info = { k: p.kind, col: p.colore ?? COLORI[p.kind] };
      const c = L.circleMarker([p.lat, p.lng], stile(i)).on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        onSel.current(p.key);
      });
      c.addTo(g);
      markers.current.set(p.key, { c, i });
    }
  }, [punti]);

  // selezione
  const prev = useRef<string | null>(null);
  useEffect(() => {
    if (prev.current != null) {
      const m = markers.current.get(prev.current);
      if (m) m.c.setStyle(stile(m.i)).setRadius(stile(m.i).radius);
    }
    if (selezionato != null) {
      const m = markers.current.get(selezionato);
      if (m) {
        m.c.setStyle(stileSel(m.i)).setRadius(stileSel(m.i).radius).bringToFront();
        map.current?.panTo(m.c.getLatLng(), { animate: true });
      }
    }
    prev.current = selezionato;
  }, [selezionato, punti]);

  // posizione utente
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    if (!utente) {
      me.current?.remove();
      me.current = null;
      return;
    }
    if (!me.current) {
      me.current = L.marker([utente.lat, utente.lng], {
        icon: L.divIcon({ className: 'me-dot', html: '<span></span>', iconSize: [22, 22] }),
        interactive: false,
        zIndexOffset: 1000,
      }).addTo(m);
    } else me.current.setLatLng([utente.lat, utente.lng]);
  }, [utente]);

  // centro / ricentra
  useEffect(() => {
    map.current?.setView([centro.lat, centro.lng], Math.max(map.current.getZoom(), 15), { animate: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [centro.lat, centro.lng, ricentra]);

  return <div ref={box} className="leaflet-box" />;
}
