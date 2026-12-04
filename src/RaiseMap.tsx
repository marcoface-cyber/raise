import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { LatLng, Nasone } from './geo';

type Props = {
  punti: Nasone[];
  utente: LatLng | null;
  centro: LatLng;
  selezionato: number | null;
  onSeleziona: (id: number) => void;
  /** incrementalo per ricentrare sull'utente */
  ricentra?: number;
};

const STILE = { radius: 6, color: '#fff5e2', weight: 2, fillColor: '#007d77', fillOpacity: 1 };
const STILE_SEL = { radius: 10, color: '#000', weight: 3, fillColor: '#00b3aa', fillOpacity: 1 };

export default function RaiseMap({ punti, utente, centro, selezionato, onSeleziona, ricentra = 0 }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const markers = useRef(new Map<number, L.CircleMarker>());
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
      attributionControl: true,
      preferCanvas: true,
    });
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      subdomains: 'abcd',
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> © <a href="https://carto.com/">CARTO</a>',
    }).addTo(m);
    m.attributionControl.setPrefix(false);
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

  // punti
  useEffect(() => {
    const g = layer.current;
    if (!g) return;
    g.clearLayers();
    markers.current.clear();
    for (const p of punti) {
      const c = L.circleMarker([p.lat, p.lng], STILE).on('click', () => onSel.current(p.id));
      c.addTo(g);
      markers.current.set(p.id, c);
    }
  }, [punti]);

  // selezione
  const prev = useRef<number | null>(null);
  useEffect(() => {
    if (prev.current != null) markers.current.get(prev.current)?.setStyle(STILE).setRadius(STILE.radius);
    if (selezionato != null) {
      const c = markers.current.get(selezionato);
      if (c) {
        c.setStyle(STILE_SEL).setRadius(STILE_SEL.radius).bringToFront();
        map.current?.panTo(c.getLatLng(), { animate: true });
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
