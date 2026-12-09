import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertOctagon, AlertTriangle, ArrowDown, ArrowLeft, ArrowLeftRight, ArrowRight,
  ArrowUpRight, CheckCircle2, Clock3, Command, Crosshair, Gauge, Radio,
  RotateCcw, ShieldAlert, ShieldCheck, Siren, Truck, Users, Zap,
} from 'lucide-react';
import { useMonsoonStore } from '@/store/useMonsoonStore';
import type { Incident, IncidentPriority } from '@/types/monsoonwatch';

const ACTIVE_STATUSES = ['REPORTED', 'UNDER_REVIEW', 'VERIFIED', 'DISPATCHED', 'ON_SCENE'];
const PRIORITY_RANK: Record<IncidentPriority, number> = { LOW: 1, MODERATE: 2, IMPORTANT: 3, HIGH: 4, CRITICAL: 5 };
const panel = 'rounded-2xl border border-slate-700/70 bg-[#0b1422]/90 shadow-[0_16px_50px_rgba(0,0,0,0.22)]';

function sampleIncident(
  id: string,
  title: string,
  description: string,
  priority: IncidentPriority,
  incidentType: Incident['incidentType'],
  assignedResourceIds: string[] = [],
): Incident {
  const now = new Date().toISOString();
  return {
    id, incidentType, title, description, location: 'Demo Sector, Mumbai',
    latitude: 19.02, longitude: 72.85, priority,
    status: assignedResourceIds.length ? 'DISPATCHED' : 'VERIFIED',
    sourceType: 'DEMO_SIMULATION', isSos: false, isSimulated: true,
    internalNotes: [], assignedResourceIds, createdAt: now, updatedAt: now,
    timeline: [{ id: `${id}-created`, incidentId: id, action: 'S.H.I.E.L.D. sample incident loaded', newValue: 'VERIFIED', isPublic: true, actorLabel: 'Demo Controller', timestamp: now }],
  };
}

const ThreatOrb: React.FC<{ level: 'NORMAL' | 'ELEVATED' | 'CRITICAL' }> = ({ level }) => {
  const critical = level === 'CRITICAL';
  const elevated = level === 'ELEVATED';
  const accent = critical ? 'text-rose-300' : elevated ? 'text-amber-300' : 'text-emerald-300';
  const border = critical ? 'border-rose-400/50' : elevated ? 'border-amber-300/50' : 'border-emerald-300/50';
  const glow = critical ? 'shadow-[0_0_55px_rgba(244,63,94,0.22)]' : elevated ? 'shadow-[0_0_55px_rgba(245,158,11,0.16)]' : 'shadow-[0_0_55px_rgba(16,185,129,0.14)]';
  return <div className={`relative mx-auto flex h-36 w-36 items-center justify-center rounded-full border ${border} ${glow} sm:h-44 sm:w-44`}>
    <div className="absolute inset-2 rounded-full border border-dashed border-white/15" />
    <div className="absolute inset-5 rounded-full border border-white/10" />
    <div className={`absolute inset-0 animate-ping rounded-full border ${border} opacity-20`} />
    <div className="relative text-center"><ShieldAlert className={`mx-auto mb-1 ${accent}`} size={25}/><div className={`text-2xl font-black tracking-wider ${accent}`}>{level}</div><div className="mt-1 text-[9px] font-bold tracking-[0.22em] text-slate-500">THREAT INDEX</div></div>
  </div>;
};

export const ShieldCommandCentre: React.FC = () => {
  const incidents = useMonsoonStore(s => s.incidents);
  const resources = useMonsoonStore(s => s.resources);
  const mergeIncident = useMonsoonStore(s => s.mergeIncident);
  const allocate = useMonsoonStore(s => s.allocateResourceToIncident);
  const reallocate = useMonsoonStore(s => s.reallocateResourceToIncident);
  const resetDemo = useMonsoonStore(s => s.resetDemo);
  const [message, setMessage] = useState('');
  const [showRules, setShowRules] = useState(false);

  const active = useMemo(() => incidents.filter(i => ACTIVE_STATUSES.includes(i.status)), [incidents]);
  const critical = active.filter(i => i.priority === 'CRITICAL');
  const highPriority = active.filter(i => PRIORITY_RANK[i.priority] >= PRIORITY_RANK.HIGH);
  const available = resources.filter(r => r.availability === 'AVAILABLE' && !r.assignedIncidentId);
  const deployed = resources.filter(r => Boolean(r.assignedIncidentId));
  const shortages = active.filter(i => PRIORITY_RANK[i.priority] >= PRIORITY_RANK.HIGH && i.assignedResourceIds.length === 0);
  const threat: 'NORMAL' | 'ELEVATED' | 'CRITICAL' =
    critical.length > 0 || highPriority.length >= 3 || shortages.length >= 2 ? 'CRITICAL' :
    highPriority.length > 0 || active.length >= 3 || (resources.length > 0 && available.length / resources.length <= 0.25) ? 'ELEVATED' : 'NORMAL';

  const runDemo = () => {
    const existingSource = incidents.find(i => i.id === 'SHIELD-DEMO-SOURCE');
    const existingTarget = incidents.find(i => i.id === 'SHIELD-DEMO-CRITICAL');
    if (existingSource && existingTarget) {
      setMessage('Scenario already loaded. Complete the transfer or reset the demo data before running it again.');
      return;
    }
    const unit = resources.find(r => r.resourceType === 'rescue_team' && r.availability === 'AVAILABLE' && !r.assignedIncidentId);
    if (!unit) {
      setMessage('No unassigned rescue team is available in the sample inventory. Use Reset demo data, then try again.');
      return;
    }
    const source = sampleIncident('SHIELD-DEMO-SOURCE', 'Road access assessment', 'A lower-priority access obstruction is being monitored by one rescue unit.', 'HIGH', 'urban_flooding', [unit.id]);
    // 'other' intentionally avoids imposing a hazard-registry resource-type restriction on this UI-only demo.
    const target = sampleIncident('SHIELD-DEMO-CRITICAL', 'Hillside building collapse', 'Simulated urgent rescue incident requiring immediate command attention.', 'CRITICAL', 'other');
    mergeIncident(target);
    mergeIncident(source);
    allocate(unit.id, source.id);
    setMessage(`${unit.name} is now assigned to the HIGH-priority incident. Reallocate it to the CRITICAL incident to see the shortage move.`);
  };

  const sourceIncident = incidents.find(i => i.id === 'SHIELD-DEMO-SOURCE');
  const targetIncident = incidents.find(i => i.id === 'SHIELD-DEMO-CRITICAL');
  const demoResource = sourceIncident?.assignedResourceIds
    .map(id => resources.find(r => r.id === id))
    .find(r => r && r.resourceType === 'rescue_team' && r.assignedIncidentId === sourceIncident.id);

  const transfer = () => {
    if (!sourceIncident || !targetIncident || !demoResource) return;
    const confirmed = window.confirm(`Move ${demoResource.name} from "${sourceIncident.title}" to "${targetIncident.title}"?\n\nThe source incident will lose its assigned resource and receive a shortage warning.`);
    if (!confirmed) return;
    const ok = reallocate(demoResource.id, sourceIncident.id, targetIncident.id);
    setMessage(ok
      ? `TRANSFER CONFIRMED — ${demoResource.name} now supports the CRITICAL incident. The HIGH-priority source incident is now flagged for a resource shortage.`
      : 'Transfer blocked. The assignment or incident state changed. Reset the demo scenario and try again.');
  };

  const resourcePercent = (count: number) => resources.length ? `${Math.round((count / resources.length) * 100)}%` : '0%';

  return <div className="relative -m-4 min-h-screen overflow-hidden bg-[#050b14] text-slate-100 sm:-m-6">
    <div className="pointer-events-none absolute inset-0 opacity-[0.16]" style={{ backgroundImage: 'linear-gradient(rgba(56,189,248,.14) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,.14) 1px, transparent 1px)', backgroundSize: '42px 42px' }} />
    <div className="pointer-events-none absolute -top-48 left-1/3 h-[520px] w-[520px] rounded-full bg-cyan-500/10 blur-[130px]" />
    <div className="pointer-events-none absolute right-0 top-[42%] h-[420px] w-[420px] rounded-full bg-blue-600/10 blur-[140px]" />

    <header className="relative z-10 border-b border-cyan-300/15 bg-[#07111e]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1700px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-7">
        <div className="flex items-center gap-3">
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-300/40 bg-cyan-300/10 shadow-[0_0_25px_rgba(34,211,238,0.15)]">
            <img
              src="/logo.jpg"
              alt="RakshaQ S.H.I.E.L.D. logo"
              className="h-full w-full rounded-xl object-cover"
            />
            <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-4 ring-[#07111e]"/>
          </div>
          <div><div className="flex items-center gap-2"><span className="text-lg font-black tracking-[0.18em]">S.H.I.E.L.D.</span><span className="rounded border border-cyan-300/30 bg-cyan-300/10 px-1.5 py-0.5 text-[9px] font-bold tracking-[0.2em] text-cyan-200">PHASE 02</span></div><p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Strategic Hazard Intelligence · Emergency Logistics & Dispatch</p></div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-lg border border-emerald-400/20 bg-emerald-400/5 px-3 py-2 text-[10px] font-bold tracking-wider text-emerald-300"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400"/> SIMULATION ONLINE</div>
          <button onClick={runDemo} className="rounded-lg border border-cyan-300/40 bg-cyan-300 px-3.5 py-2 text-xs font-black tracking-wide text-[#04111c] shadow-[0_0_22px_rgba(34,211,238,0.15)] transition hover:bg-cyan-200"><span className="inline-flex items-center gap-2"><Zap size={14}/> LOAD SCENARIO</span></button>
          <button onClick={() => { resetDemo(); setMessage('Demo state reset. Load the scenario to begin again.'); }} className="rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-slate-500"><span className="inline-flex items-center gap-2"><RotateCcw size={13}/> RESET</span></button>
          <Link to="/responder" className="rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-cyan-300/40"><span className="inline-flex items-center gap-2"><ArrowLeft size={13}/> MAIN CONSOLE</span></Link>
        </div>
      </div>
      <div className="border-t border-white/5 bg-black/20"><div className="mx-auto flex max-w-[1700px] flex-wrap items-center justify-between gap-2 px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-500 sm:px-7"><div className="flex items-center gap-4"><span className="inline-flex items-center gap-1.5"><Radio size={12} className="text-cyan-300"/> Command network</span><span className="hidden sm:inline">/</span><span className="hidden sm:inline">National operations view</span><span className="hidden sm:inline">/</span><span className="text-cyan-200">Resource prioritization module</span></div><span className="inline-flex items-center gap-1.5"><Clock3 size={12}/> {new Date().toLocaleString()}</span></div></div>
    </header>

    <main className="relative z-10 mx-auto max-w-[1700px] space-y-5 px-4 py-6 sm:px-7 sm:py-8">
      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,.75fr)]">
        <div className={`${panel} relative overflow-hidden p-5 sm:p-7`}>
          <div className="absolute right-0 top-0 h-40 w-40 rounded-full border border-cyan-300/10"/><div className="absolute right-7 top-7 h-26 w-26 rounded-full border border-cyan-300/10"/>
          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div><div className="mb-3 flex items-center gap-2 text-[10px] font-black tracking-[0.24em] text-cyan-200"><Crosshair size={14}/> LIVE OPERATIONAL PICTURE</div><h1 className="max-w-2xl text-3xl font-black leading-tight tracking-tight sm:text-4xl">Emergency Command <span className="text-cyan-300">Centre</span></h1><p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">One operational picture. Limited resources. Decisions with visible consequences.</p></div>
            <div className="rounded-xl border border-cyan-300/20 bg-cyan-300/5 px-3 py-2"><div className="text-[9px] font-bold tracking-[0.2em] text-slate-500">SYSTEM ID</div><div className="mt-1 font-mono text-xs text-cyan-200">SHIELD / OPS-02</div></div>
          </div>
          <div className="relative mt-7 grid gap-6 md:grid-cols-[190px_1fr] md:items-center">
            <ThreatOrb level={threat}/>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/8 bg-black/20 p-3"><div className="text-[9px] font-bold tracking-[0.18em] text-slate-500">ACTIVE INCIDENTS</div><div className="mt-2 text-3xl font-black tabular-nums">{active.length.toString().padStart(2, '0')}</div><div className="mt-1 text-[10px] text-slate-500">Across monitored zones</div></div>
              <div className="rounded-xl border border-rose-400/20 bg-rose-400/5 p-3"><div className="text-[9px] font-bold tracking-[0.18em] text-rose-300/70">CRITICAL EVENTS</div><div className="mt-2 text-3xl font-black tabular-nums text-rose-300">{critical.length.toString().padStart(2, '0')}</div><div className="mt-1 text-[10px] text-slate-500">Immediate attention</div></div>
              <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-3"><div className="text-[9px] font-bold tracking-[0.18em] text-emerald-300/70">AVAILABLE UNITS</div><div className="mt-2 text-3xl font-black tabular-nums text-emerald-300">{available.length.toString().padStart(2, '0')}</div><div className="mt-1 text-[10px] text-slate-500">{resourcePercent(available.length)} of inventory</div></div>
              <div className="rounded-xl border border-sky-400/20 bg-sky-400/5 p-3"><div className="text-[9px] font-bold tracking-[0.18em] text-sky-300/70">DEPLOYED UNITS</div><div className="mt-2 text-3xl font-black tabular-nums text-sky-300">{deployed.length.toString().padStart(2, '0')}</div><div className="mt-1 text-[10px] text-slate-500">{resourcePercent(deployed.length)} of inventory</div></div>
            </div>
          </div>
          <button onClick={() => setShowRules(v => !v)} className="mt-5 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-cyan-200/80 hover:text-cyan-100"><Gauge size={13}/> Threat assessment rules <ArrowUpRight size={12}/></button>
          {showRules && <div className="mt-3 rounded-xl border border-cyan-300/15 bg-cyan-300/5 p-3 text-[11px] leading-5 text-slate-300">CRITICAL: any active CRITICAL incident, 3+ active HIGH/CRITICAL incidents, or 2+ high-priority shortages. ELEVATED: any active HIGH incident, 3+ active incidents, or 25% or fewer units available. Otherwise NORMAL. These are predefined demonstration rules, not an official national threat rating.</div>}
        </div>

        <aside className={`${panel} p-5`}>
          <div className="flex items-center justify-between"><div className="text-[10px] font-black tracking-[0.2em] text-slate-400">RESOURCE READINESS</div><Truck size={17} className="text-cyan-200"/></div>
          <div className="mt-5 space-y-5">
            <div><div className="flex justify-between text-xs"><span className="text-emerald-300">Available capacity</span><b>{available.length} / {resources.length}</b></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800"><div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-300 transition-all duration-500" style={{ width: resourcePercent(available.length) }}/></div></div>
            <div><div className="flex justify-between text-xs"><span className="text-sky-300">Deployed capacity</span><b>{deployed.length} / {resources.length}</b></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800"><div className="h-full rounded-full bg-gradient-to-r from-sky-600 to-cyan-300 transition-all duration-500" style={{ width: resourcePercent(deployed.length) }}/></div></div>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-2"><div className="rounded-lg border border-white/8 bg-black/20 p-3"><Users size={15} className="text-slate-400"/><div className="mt-2 text-xl font-black">{resources.length}</div><div className="text-[9px] uppercase tracking-wider text-slate-500">Total inventory</div></div><div className="rounded-lg border border-amber-300/15 bg-amber-300/5 p-3"><AlertTriangle size={15} className="text-amber-300"/><div className="mt-2 text-xl font-black text-amber-200">{shortages.length}</div><div className="text-[9px] uppercase tracking-wider text-slate-500">Shortage flags</div></div></div>
          <p className="mt-4 text-[10px] leading-5 text-slate-500">Inventory and deployment figures use the current in-app sample state. They are not a live emergency-service fleet feed.</p>
        </aside>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.1fr_.9fr]">
        <div className={`${panel} p-5`}>
          <div className="flex flex-wrap items-center justify-between gap-2"><div><div className="text-[10px] font-black tracking-[0.2em] text-rose-300">PRIORITY WATCH</div><h2 className="mt-1 text-lg font-bold">Critical incident queue</h2></div><span className="rounded-full border border-rose-300/20 bg-rose-300/5 px-2.5 py-1 text-[10px] font-bold text-rose-200">{critical.length} NEED ACTION</span></div>
          <div className="mt-4 space-y-2">{critical.length ? critical.map(i => <article key={i.id} className="rounded-xl border border-rose-400/20 bg-gradient-to-r from-rose-950/35 to-transparent p-3.5"><div className="flex flex-wrap items-start justify-between gap-2"><div className="flex items-start gap-3"><div className="mt-0.5 rounded-lg border border-rose-300/20 bg-rose-300/10 p-2 text-rose-300"><Siren size={16}/></div><div><h3 className="text-sm font-bold">{i.title}</h3><p className="mt-1 text-[10px] text-slate-500">{i.id} · {i.location}</p></div></div><span className="rounded border border-rose-300/30 px-2 py-1 text-[9px] font-black tracking-wider text-rose-200">CRITICAL</span></div><div className="mt-3 flex items-center justify-between border-t border-white/5 pt-2 text-[10px]"><span className="text-slate-400">Assigned resources</span><b className={i.assignedResourceIds.length ? 'text-emerald-300' : 'text-rose-300'}>{i.assignedResourceIds.length} UNIT(S)</b></div></article>) : <div className="rounded-xl border border-dashed border-slate-700 p-6 text-center text-xs text-slate-500"><ShieldCheck size={22} className="mx-auto mb-2 text-emerald-300"/>No active critical incidents in the current sample.</div>}</div>
        </div>
        <div className={`${panel} p-5`}>
          <div className="flex items-center justify-between"><div><div className="text-[10px] font-black tracking-[0.2em] text-amber-300">RESOURCE GAP MONITOR</div><h2 className="mt-1 text-lg font-bold">Shortage warnings</h2></div><AlertOctagon size={19} className="text-amber-300"/></div>
          <div className="mt-4 space-y-2">{shortages.length ? shortages.map(i => <article key={i.id} role="alert" className="rounded-xl border border-amber-300/25 bg-amber-300/5 p-3"><div className="flex gap-2.5"><AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-300"/><div className="min-w-0"><div className="text-xs font-bold text-amber-100">{i.title}</div><div className="mt-1 text-[10px] leading-5 text-amber-100/65">{i.priority} · {i.id} currently has no assigned resources. Reassess allocation.</div></div></div></article>) : <div className="rounded-xl border border-dashed border-slate-700 p-6 text-center text-xs text-slate-500"><CheckCircle2 size={22} className="mx-auto mb-2 text-emerald-300"/>No high-priority resource gaps detected.</div>}</div>
          <div className="mt-4 rounded-lg border border-white/5 bg-black/20 p-3 text-[10px] leading-5 text-slate-500">Warnings are recalculated from incident priority and current resource assignments. A reallocation can clear one warning and create another.</div>
        </div>
      </section>

      <section className={`${panel} overflow-hidden`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 px-5 py-4"><div><div className="text-[10px] font-black tracking-[0.2em] text-cyan-200">COMMAND DECISION SIMULATOR</div><h2 className="mt-1 text-lg font-bold">Resource reallocation pathway</h2><p className="mt-1 text-xs text-slate-500">Move one unit. Watch the shortage move. Prevent duplicate assignment.</p></div><span className="rounded border border-cyan-300/20 bg-cyan-300/5 px-2 py-1 text-[9px] font-bold tracking-wider text-cyan-200">HUMAN APPROVAL REQUIRED</span></div>
        <div className="grid gap-3 p-5 md:grid-cols-[1fr_50px_1fr] md:items-center">
          <article className="rounded-xl border border-amber-300/20 bg-amber-300/[0.04] p-4"><div className="flex items-center justify-between"><span className="text-[9px] font-black tracking-[0.2em] text-amber-200">SOURCE INCIDENT</span><span className="rounded border border-amber-300/20 px-2 py-0.5 text-[9px] font-bold text-amber-200">HIGH</span></div><h3 className="mt-3 text-sm font-bold">{sourceIncident?.title ?? 'Awaiting scenario'}</h3><p className="mt-1 text-[10px] text-slate-500">{sourceIncident?.id ?? 'Load the sample scenario to begin'}</p><div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3"><span className="text-[10px] text-slate-400">Assigned units</span><b className="font-mono text-lg">{sourceIncident?.assignedResourceIds.length ?? '—'}</b></div><div className="mt-2 text-[10px] text-slate-500">{sourceIncident?.assignedResourceIds.length ? 'Resource currently deployed here' : 'No resource assigned'}</div></article>
          <div className="flex items-center justify-center"><div className="rounded-full border border-cyan-300/20 bg-cyan-300/5 p-3 text-cyan-200"><ArrowRight size={20} className="hidden md:block"/><ArrowDown size={20} className="md:hidden"/></div></div>
          <article className="rounded-xl border border-rose-300/25 bg-rose-300/[0.04] p-4"><div className="flex items-center justify-between"><span className="text-[9px] font-black tracking-[0.2em] text-rose-200">DESTINATION INCIDENT</span><span className="rounded border border-rose-300/20 px-2 py-0.5 text-[9px] font-bold text-rose-200">CRITICAL</span></div><h3 className="mt-3 text-sm font-bold">{targetIncident?.title ?? 'Awaiting scenario'}</h3><p className="mt-1 text-[10px] text-slate-500">{targetIncident?.id ?? 'Load the sample scenario to begin'}</p><div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3"><span className="text-[10px] text-slate-400">Assigned units</span><b className="font-mono text-lg">{targetIncident?.assignedResourceIds.length ?? '—'}</b></div><div className="mt-2 text-[10px] text-slate-500">{targetIncident?.assignedResourceIds.length ? 'Critical incident now has support' : 'Awaiting resource assignment'}</div></article>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/8 bg-black/20 px-5 py-4"><div className="min-w-0 text-xs text-slate-400">{demoResource ? <span>Selected unit: <b className="text-cyan-200">{demoResource.name}</b></span> : sourceIncident && targetIncident ? <span className="text-emerald-300">Transfer complete or no eligible source unit remains.</span> : <span>Load the demonstration scenario to populate both incidents.</span>}</div><button disabled={!demoResource || !sourceIncident || !targetIncident} onClick={transfer} className="rounded-lg border border-cyan-200/30 bg-cyan-300 px-4 py-2.5 text-xs font-black tracking-wide text-[#06111c] shadow-[0_0_24px_rgba(34,211,238,0.13)] transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-40"><span className="inline-flex items-center gap-2"><ArrowLeftRight size={14}/> {demoResource ? 'AUTHORIZE RESOURCE TRANSFER' : 'TRANSFER COMPLETE'}</span></button></div>
        {message && <div role="status" className="border-t border-cyan-300/15 bg-cyan-300/5 px-5 py-3 text-xs leading-5 text-cyan-100"><span className="font-black tracking-wider">SYSTEM MESSAGE //</span> {message}</div>}
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-4 text-[9px] uppercase tracking-[0.16em] text-slate-600"><span className="inline-flex items-center gap-1.5"><Command size={12}/> S.H.I.E.L.D. · Emergency decision support prototype</span><span>Simulated data · No real-world dispatch · Rule-based threat index</span></footer>
    </main>
  </div>;
};