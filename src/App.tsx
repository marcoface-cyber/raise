import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { currentUser } from './auth';
import Welcome from './pages/Welcome';
import Register from './pages/Register';
import Login from './pages/Login';
import Home from './pages/Home';
import Placeholder from './pages/Placeholder';
import Profile from './pages/Profile';
import { BagniIcon, MobilitaIcon, NasoniIcon, RifiutiIcon } from './CardIcons';

function Private({ children }: { children: ReactNode }) {
  return currentUser() ? <>{children}</> : <Navigate to="/" replace />;
}

function Public({ children }: { children: ReactNode }) {
  return currentUser() ? <Navigate to="/home" replace /> : <>{children}</>;
}

function MapIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="#fff5e2" strokeWidth="1.6" strokeLinejoin="round">
      <path d="M9 4 3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5z" />
      <path d="M9 4v13.5M15 6.5V20" />
    </svg>
  );
}

function ScanIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="#fff5e2" strokeWidth="1.6" strokeLinecap="round">
      <path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" />
      <rect x="8" y="8" width="3" height="3" fill="#fff5e2" stroke="none" />
      <rect x="13" y="8" width="3" height="3" fill="#fff5e2" stroke="none" />
      <rect x="8" y="13" width="3" height="3" fill="#fff5e2" stroke="none" />
      <path d="M13.5 13.5h2.5v2.5" />
    </svg>
  );
}

function TicketIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="#fff5e2">
      <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5V9a3 3 0 0 0 0 6v2.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5V15a3 3 0 0 0 0-6z" />
      <path d="M14.5 6.5v2M14.5 11v2M14.5 15.5v2" stroke="#1a8a87" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

const SOON = 'Questa sezione è in costruzione e arriverà nella prossima fase.';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Public><Welcome /></Public>} />
        <Route path="/registrati" element={<Public><Register /></Public>} />
        <Route path="/accedi" element={<Public><Login /></Public>} />
        <Route path="/home" element={<Private><Home /></Private>} />
        <Route
          path="/rifiuti"
          element={
            <Private>
              <Placeholder
                title="Rifiuti Smart"
                icon={<RifiutiIcon />}
                wip
                text="Stiamo lavorando a questa funzione: presto potrai segnalare e gestire i rifiuti in modo intelligente."
                note="Torna a trovarci nelle prossime versioni di RAISE."
              />
            </Private>
          }
        />
        <Route path="/nasoni" element={<Private><Placeholder title="Nasoni" icon={<NasoniIcon />} text="La mappa dei nasoni di Roma sta arrivando." note={SOON} /></Private>} />
        <Route path="/mobilita" element={<Private><Placeholder title="Mobilità" icon={<MobilitaIcon />} text="Percorsi e biglietti stanno arrivando." note={SOON} /></Private>} />
        <Route path="/bagni" element={<Private><Placeholder title="Bagni pubblici" icon={<BagniIcon />} text="La mappa dei bagni pubblici sta arrivando." note={SOON} /></Private>} />
        <Route path="/mappa" element={<Private><Placeholder tab title="Mappa" icon={<MapIcon />} text="Una sola mappa di Roma con nasoni e bagni pubblici, filtrabili." note={SOON} /></Private>} />
        <Route path="/scansiona" element={<Private><Placeholder tab title="Scansiona" icon={<ScanIcon />} text="Inquadra il codice QR per sbloccare un bagno pubblico o attivare una fontanella." note={SOON} /></Private>} />
        <Route path="/biglietti" element={<Private><Placeholder tab title="Biglietti" icon={<TicketIcon />} text="Qui troverai i biglietti ATAC acquistati dalla sezione Mobilità." note="Non hai ancora biglietti. Questa sezione arriverà insieme a Mobilità." /></Private>} />
        <Route path="/profilo" element={<Private><Profile /></Private>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
