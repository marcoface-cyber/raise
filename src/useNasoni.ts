import { useEffect, useMemo, useState } from 'react';
import { caricaNasoni, distanza, ROMA, usePosizione, type LatLng, type Nasone } from './geo';

/** Dati condivisi dalla pagina Nasoni e dalla Mappa. */
export function useNasoni() {
  const [nasoni, setNasoni] = useState<Nasone[]>([]);
  const [errore, setErrore] = useState('');
  const [posizione, riprova] = usePosizione();
  const [centro, setCentro] = useState<LatLng>(ROMA);
  const [ricentra, setRicentra] = useState(0);
  const [agganciato, setAgganciato] = useState(false);

  useEffect(() => {
    caricaNasoni().then(setNasoni, (e: Error) => setErrore(e.message));
  }, []);

  const utente = posizione.stato === 'ok' && !posizione.fuoriRoma ? posizione.pos : null;

  // al primo rilevamento della posizione, centra la mappa su di te
  useEffect(() => {
    if (utente && !agganciato) {
      setCentro(utente);
      setAgganciato(true);
    }
  }, [utente, agganciato]);

  // riferimento per le distanze: tu, oppure il centro di Roma
  const rif = utente ?? ROMA;
  const ordinati = useMemo(
    () =>
      nasoni
        .map((n) => ({ ...n, dist: distanza(rif, n) }))
        .sort((a, b) => a.dist - b.dist),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [nasoni, Math.round(rif.lat * 2000), Math.round(rif.lng * 2000)],
  );

  function vaiAMe() {
    if (utente) {
      setCentro(utente);
      setRicentra((r) => r + 1);
    } else riprova();
  }

  return { nasoni, ordinati, errore, posizione, utente, centro, ricentra, vaiAMe, riprova };
}
