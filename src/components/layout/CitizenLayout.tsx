import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Activity, AlertTriangle, FileText, Home, LifeBuoy, Map as MapIcon,
  Menu, Play, RotateCcw, Shield, X, Umbrella, ChevronRight,
} from 'lucide-react';
import { useMonsoonStore } from '@/store/useMonsoonStore';
import { TRANSLATIONS } from '@/i18n/translations';
import { LanguageSelector } from '@/components/shared/LanguageSelector';

export const CitizenLayout: React.FC = () => {
  const language = useMonsoonStore((s) => s.language);
  const isDemoMode = useMonsoonStore((s) => s.isDemoMode);
  const triggerFullDemoScenario = useMonsoonStore((s) => s.triggerFullDemoScenario);
  const resetDemo = useMonsoonStore((s) => s.resetDemo);
  const demoStepLog = useMonsoonStore((s) => s.demoStepLog);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const t = TRANSLATIONS[language];

  const navItems = [
    { to: '/', label: t.nav.home, icon: Home, end: true },
    { to: '/report', label: t.nav.report, icon: FileText },
    { to: '/shelters', label: t.nav.shelters, icon: Umbrella },
    { to: '/my-reports', label: t.nav.myReports, icon: Activity },
    { to: '/map', label: t.nav.map, icon: MapIcon },
    { to: '/safety', label: t.nav.safety, icon: Shield },
  ];

  useEffect(() => setDrawerOpen(false), [location.pathname]);
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setDrawerOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  return (
    <div className="min-h-screen bg-[#f7f9fc] text-slate-900 flex flex-col">
      {isDemoMode && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-950">
          <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold">DEMO MODE · Information and activity may be simulated</span>
            <span>{demoStepLog.length ? `${demoStepLog.length} demo events recorded` : 'Demo scenario ready'}</span>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto h-[72px] px-4 sm:px-6 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-3 min-w-0" aria-label="RakshaQ home">
            <img
              src="/logo.jpg"
              alt="RakshaQ logo"
              className="w-11 h-11 rounded-2xl object-cover shrink-0"
            />
            <span className="min-w-0">
              <span className="block text-lg font-extrabold tracking-tight text-[#14243a] leading-tight">RAKSHAQ</span>
              <span className="block text-xs text-slate-500">Predict. Prepare. Protect.</span>
            </span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSelector />
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              aria-expanded={drawerOpen}
              aria-controls="citizen-navigation-drawer"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Menu className="w-5 h-5" /> <span className="hidden sm:inline">Menu</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-9">
        <Outlet />
      </main>

      <footer className="bg-white border-t border-slate-200 px-4 py-4">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600">
          <span>RAKSHAQ · Emergency information and assistance</span>
          <span className="font-semibold">For immediate emergency help in India, call 112.</span>
        </div>
      </footer>

      {drawerOpen && (
        <div className="fixed inset-0 z-50" role="presentation">
          <button className="absolute inset-0 bg-slate-950/45" onClick={() => setDrawerOpen(false)} aria-label="Close menu overlay" />
          <aside
            id="citizen-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Main menu"
            className="absolute right-0 top-0 h-full w-[min(88vw,380px)] bg-white shadow-2xl flex flex-col"
          >
            <div className="px-5 py-5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-slate-500 font-bold">RAKSHAQ</p>
                <h2 className="text-xl font-bold text-slate-900 mt-1">How can we help?</h2>
              </div>
              <button onClick={() => setDrawerOpen(false)} aria-label="Close menu" className="p-2 rounded-xl hover:bg-slate-100"><X className="w-5 h-5" /></button>
            </div>
            <nav className="p-3 flex-1 overflow-y-auto" aria-label="Main navigation">
              <p className="px-3 pt-2 pb-2 text-[11px] uppercase tracking-wider text-slate-500 font-bold">Citizen services</p>
              <div className="space-y-1">
                {navItems.map((item) => (
                  <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) =>
                    `group flex items-center gap-3 px-3 py-3.5 rounded-xl text-sm font-semibold transition ${isActive ? 'bg-[#eaf2fb] text-[#14243a]' : 'text-slate-700 hover:bg-slate-50'}`
                  }>
                    <item.icon className="w-5 h-5 shrink-0" />
                    <span className="flex-1">{item.label}</span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </NavLink>
                ))}
              </div>
              <div className="my-4 border-t border-slate-200" />
              <p className="px-3 pb-2 text-[11px] uppercase tracking-wider text-slate-500 font-bold">Emergency operations</p>
              <Link to="/responder" className="flex items-center gap-3 px-3 py-3.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50">
                <LifeBuoy className="w-5 h-5" /><span className="flex-1">Responder command center</span><ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>
              {isDemoMode && (
                <div className="mt-5 rounded-xl bg-amber-50 border border-amber-200 p-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-amber-950"><AlertTriangle className="w-4 h-4" /> Demo controls</div>
                  <p className="text-xs text-amber-900 mt-1">Use these controls for the hackathon demonstration only.</p>
                  <div className="grid grid-cols-2 gap-2 mt-3">
                    <button onClick={triggerFullDemoScenario} className="flex items-center justify-center gap-1.5 rounded-lg bg-[#14243a] text-white text-xs font-bold py-2.5"><Play className="w-3.5 h-3.5" /> Run demo</button>
                    <button onClick={resetDemo} className="flex items-center justify-center gap-1.5 rounded-lg border border-amber-300 bg-white text-amber-950 text-xs font-bold py-2.5"><RotateCcw className="w-3.5 h-3.5" /> Reset</button>
                  </div>
                </div>
              )}
            </nav>
            <div className="border-t border-slate-200 p-4 bg-slate-50">
              <p className="text-xs text-slate-600 leading-relaxed"><strong>Need urgent help?</strong> Close this menu and use the red emergency assistance button on the home screen, or call 112.</p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};