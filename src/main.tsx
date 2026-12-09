import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { CitizenLayout } from '@/components/layout/CitizenLayout';
import { CitizenLandingPage } from '@/pages/citizen/CitizenLandingPage';
import { CitizenMapPage } from '@/pages/citizen/CitizenMapPage';
import { CitizenReportPage } from '@/pages/citizen/CitizenReportPage';
import { ResponderRoute } from '@/pages/responder/ResponderRoute';
import { MyReportsPage, SheltersPage, SafetyPage } from '@/pages/citizen/AdditionalCitizenPages';
import { IncidentSyncBridge } from '@/components/shared/IncidentSyncBridge';
import 'leaflet/dist/leaflet.css';
import '@/index.css';

function NotFound() { return <div className="p-12 text-center"><h1 className="text-2xl font-bold">Page not found</h1><Link className="text-sky-700 underline" to="/">Return to RakshaQ</Link></div>; }

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <IncidentSyncBridge />
      <Routes>
        <Route element={<CitizenLayout />}>
          <Route index element={<CitizenLandingPage />} />
          <Route path="map" element={<CitizenMapPage />} />
          <Route path="report" element={<CitizenReportPage />} />
          <Route path="my-reports" element={<MyReportsPage />} />
          <Route path="shelters" element={<SheltersPage />} />
          <Route path="safety" element={<SafetyPage />} />
        </Route>
        <Route path="/responder/*" element={<ResponderRoute />} />
        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
);
