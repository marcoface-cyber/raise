import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { LatLng } from './geo';

export type Linea = { coords: [number, number][]; colore: string; tratteggio?: boolean; spessore?: number };
export type Segno = LatLng & { tipo: 'da' | 'a' | 'cambio' | 'fermata'; testo?: string; colore?: string };

type Props = {
  linee: Linea[];
  segni: Segno[];
  utente: LatLng | null;
  centro: LatLng;
  /** spazio in basso coperto dal pannello, in pixel */
  margineBasso: number;
  margineAlto: number;
};

/** Mappa a tutto schermo stile "Maps": percorso disegnato sulle strade, partenza, arrivo e cambi. */
export default function PercorsoMap({ linee, segni, utente, centro, margineBasso, margineAlto }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const strato = useRef<L.LayerGroup | null>(null);
  const me = useRef<L.Marker | null>(null);

  useEffect(() => {
    if (!box.current) return;
    const m = L.map(box.current, { zoomControl: false, center: [centro.lat, centro.lng], zoom: 13 });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(m);
    m.attributionControl.setPrefix(false);
    m.attributionControl.setPosition('topright');
    strato.current = L.layerGroup().addTo(m);
    map.current = m;
    const ro = new ResizeObserver(() => m.invalidateSize());
    ro.observe(box.current);
    return () => {
      ro.disconnect();
      m.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const m = map.current;
    const g = strato.current;
    if (!m || !g) return;
    g.clearLayers();
    const tutti: [number, number][] = [];

    for (const l of linee) {
      if (l.coords.length < 2) continue;
      tutti.push(...l.coords);
      if (l.tratteggio) {
        L.polyline(l.coords, { color: l.colore, weight: l.spessore ?? 5, dashArray: '1 10', lineCap: 'round', opacity: 0.95 }).addTo(g);
      } else {
        L.polyline(l.coords, { color: '#ffffff', weight: (l.spessore ?? 7) + 4, opacity: 0.9, lineCap: 'round', lineJoin: 'round' }).addTo(g);
        L.polyline(l.coords, { color: l.colore, weight: l.spessore ?? 7, opacity: 1, lineCap: 'round', lineJoin: 'round' }).addTo(g);
      }
    }

    for (const s of segni) {
      tutti.push([s.lat, s.lng]);
      if (s.tipo === 'fermata') {
        L.circleMarker([s.lat, s.lng], { radius: 4, color: s.colore ?? '#333', weight: 2, fillColor: '#fff', fillOpacity: 1 }).addTo(g);
      } else if (s.tipo === 'cambio') {
        L.circleMarker([s.lat, s.lng], { radius: 7, color: '#111', weight: 3, fillColor: '#fff', fillOpacity: 1 })
          .bindTooltip(s.testo ?? '', { direction: 'right', offset: [8, 0], className: 'stop-tip', permanent: true })
          .addTo(g);
      } else {
        L.marker([s.lat, s.lng], {
          icon: L.divIcon({
            className: `route-pin ${s.tipo === 'da' ? 'from' : 'to'}`,
            html: s.tipo === 'a' ? '<i class="pin-drop"></i>' : '<span></span>',
            iconSize: s.tipo === 'a' ? [30, 40] : [22, 22],
            iconAnchor: s.tipo === 'a' ? [15, 38] : [11, 11],
          }),
          zIndexOffset: 500,
        }).addTo(g);
      }
    }

    if (tutti.length) {
      m.fitBounds(L.latLngBounds(tutti), {
        paddingTopLeft: [30, margineAlto + 20],
        paddingBottomRight: [30, margineBasso + 20],
        maxZoom: 17,
        animate: true,
      });
    }
  }, [linee, segni, margineBasso, margineAlto]);

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    if (!utente) {
      me.current?.remove();
      me.current = null;
      return;
    }
    if (!me.current)
      me.current = L.marker([utente.lat, utente.lng], {
        icon: L.divIcon({ className: 'me-dot', html: '<span></span>', iconSize: [22, 22] }),
        interactive: false,
        zIndexOffset: 1000,
      }).addTo(m);
    else me.current.setLatLng([utente.lat, utente.lng]);
  }, [utente]);

  return <div ref={box} className="leaflet-box" />;
}
