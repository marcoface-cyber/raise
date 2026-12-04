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
};

const COLORI = { nasone: '#007d77', bagno: '#c9822b' };
const stile = (k: Punto['kind']) => ({ radius: k === 'bagno' ? 7 : 6, color: '#fff5e2', weight: 2, fillColor: COLORI[k], fillOpacity: 1 });
const stileSel = (k: Punto['kind']) => ({ radius: 11, color: '#000', weight: 3, fillColor: COLORI[k], fillOpacity: 1 });

export default function RaiseMap({ punti, utente, centro, selezionato, onSeleziona, ricentra = 0 }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const markers = useRef(new Map<string, { c: L.CircleMarker; k: Punto['kind'] }>());
  const me = useRef<L.Marker | null>(null);
  const onSel = useRef(onSeleziona);
  onSel.current = onSeleziona;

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
    const ordine = [...punti].sort((a, b) => (a.kind === b.kind ? 0 : a.kind === 'nasone' ? -1 : 1));
    for (const p of ordine) {
      const c = L.circleMarker([p.lat, p.lng], stile(p.kind)).on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        onSel.current(p.key);
      });
      c.addTo(g);
      markers.current.set(p.key, { c, k: p.kind });
    }
  }, [punti]);

  // selezione
  const prev = useRef<string | null>(null);
  useEffect(() => {
    if (prev.current != null) {
      const m = markers.current.get(prev.current);
      if (m) m.c.setStyle(stile(m.k)).setRadius(stile(m.k).radius);
    }
    if (selezionato != null) {
      const m = markers.current.get(selezionato);
      if (m) {
        m.c.setStyle(stileSel(m.k)).setRadius(stileSel(m.k).radius).bringToFront();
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
