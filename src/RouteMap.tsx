import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { LatLng } from './geo';

const pin = (cls: string, txt: string) =>
  L.divIcon({ className: `route-pin ${cls}`, html: `<span>${txt}</span>`, iconSize: [30, 30], iconAnchor: [15, 15] });

/** Mappa con partenza (A), arrivo (B) e una linea tra i due. */
export default function RouteMap({ da, a }: { da: LatLng; a: LatLng }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!box.current) return;
    const m = L.map(box.current, { zoomControl: false, attributionControl: true });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(m);
    m.attributionControl.setPrefix(false);

    // linea leggermente curva tra i due punti
    const mid = { lat: (da.lat + a.lat) / 2, lng: (da.lng + a.lng) / 2 };
    const dx = a.lng - da.lng;
    const dy = a.lat - da.lat;
    const ctrl = { lat: mid.lat + dx * 0.18, lng: mid.lng - dy * 0.18 };
    const pts: [number, number][] = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      pts.push([
        (1 - t) ** 2 * da.lat + 2 * (1 - t) * t * ctrl.lat + t ** 2 * a.lat,
        (1 - t) ** 2 * da.lng + 2 * (1 - t) * t * ctrl.lng + t ** 2 * a.lng,
      ]);
    }
    L.polyline(pts, { color: '#000', weight: 7, opacity: 0.25 }).addTo(m);
    L.polyline(pts, { color: '#007d77', weight: 5, dashArray: '2 10', lineCap: 'round' }).addTo(m);
    L.marker([da.lat, da.lng], { icon: pin('from', 'A') }).addTo(m);
    L.marker([a.lat, a.lng], { icon: pin('to', 'B') }).addTo(m);
    m.fitBounds(L.latLngBounds(pts), { padding: [36, 36] });

    const ro = new ResizeObserver(() => m.invalidateSize());
    ro.observe(box.current);
    return () => {
      ro.disconnect();
      m.remove();
    };
  }, [da.lat, da.lng, a.lat, a.lng]);

  return <div ref={box} className="leaflet-box" />;
}
