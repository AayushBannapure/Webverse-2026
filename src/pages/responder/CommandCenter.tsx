import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, AlertTriangle, ArrowLeft, Play, RotateCcw, ShieldCheck, Truck, Users } from 'lucide-react';
import { useMonsoonStore } from '@/store/useMonsoonStore';
import { MonsoonMap } from '@/components/map/MonsoonMap';
import { PriorityBadge, RiskBadge, StatusBadge, ProvenanceBadge } from '@/components/shared/StatusBadges';
import { buildCascadeNetwork } from '@/engines/cascadeEngine';
import { HAZARD_REGISTRY } from '@/data/hazardRegistry';
import type { EmergencyResource, HazardId, Incident, IncidentPriority, IncidentStatus, RescueStatus, ResourceAvailability, ResourceType } from '@/types/monsoonwatch';
import { ResourceShortagePanel } from '@/components/responder/ResourceShortagePanel';

const panel = 'rounded-xl border border-slate-700 bg-slateNavy p-4';

function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const rad = (value: number) => (value * Math.PI) / 180;
  const dLat = rad(bLat - aLat);
  const dLng = rad(bLng - aLng);
  const h = Math.sin(dLat / 2) ** 2
    + Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function compatibleResourceTypes(incident: Incident): ResourceType[] {
  const text = `${incident.incidentType} ${incident.title} ${incident.description}`.toLowerCase();
  if (/flood|water|boat|waterlog|rain/.test(text)) {
    return ['boat_unit', 'rescue_team', 'fire_truck', 'disaster_personnel'];
  }
  if (/fire|burn|smoke/.test(text)) return ['fire_truck', 'disaster_personnel', 'ambulance'];
  if (/medical|health|injur|ambulance/.test(text)) return ['ambulance', 'medical_team', 'disaster_personnel'];
  if (/earthquake|collapse|building|landslide/.test(text)) {
    return ['rescue_team', 'disaster_personnel', 'ambulance', 'fire_truck'];
  }
  if (/cyclone|storm|wind/.test(text)) {
    return ['disaster_personnel', 'rescue_team', 'fire_truck', 'ambulance'];
  }
  return ['disaster_personnel', 'rescue_team', 'ambulance', 'fire_truck', 'medical_team', 'boat_unit'];
}

function recommendResource(incident: Incident, resources: EmergencyResource[], assignedResourceIds: Set<string>) {
  const preferred = compatibleResourceTypes(incident);
  const candidates = resources
    .filter((resource) => resource.availability === 'AVAILABLE' && !resource.assignedIncidentId && !assignedResourceIds.has(resource.id))
    .map((resource) => {
      const distance = distanceKm(resource.latitude, resource.longitude, incident.latitude, incident.longitude);
      const typeRank = preferred.indexOf(resource.resourceType);
      // Compatibility is the first criterion; distance breaks ties between comparable units.
      return { resource, distance, typeRank: typeRank < 0 ? preferred.length : typeRank };
    })
    .sort((a, b) => a.typeRank - b.typeRank || a.distance - b.distance);
  return candidates[0] ?? null;
}


export const CommandCenter: React.FC = () => {
  const [tab, setTab] = useState<'overview'|'incidents'|'resources'|'intelligence'>('overview');
  const [selectedHazard, setSelectedHazard] = useState<HazardId>('extreme_rainfall');
  const [selectedIncident, setSelectedIncident] = useState('');
  const [note, setNote] = useState('');
  const [realtimeStatus, setRealtimeStatus] = useState<'CONNECTING'|'CONNECTED'|'ERROR'|'CLOSED'>('CONNECTING');
  const [lastRealtimeUpdate, setLastRealtimeUpdate] = useState<string | null>(null);
  useEffect(() => {
    const onStatus = (event: Event) => {
      const detail = (event as CustomEvent<{status: 'CONNECTING'|'CONNECTED'|'ERROR'|'CLOSED'}>).detail;
      if (detail?.status) setRealtimeStatus(detail.status);
    };
    const onIncident = () => setLastRealtimeUpdate(new Date().toLocaleTimeString());
    window.addEventListener('monsoonwatch:realtime-status', onStatus);
    window.addEventListener('monsoonwatch:incident-received', onIncident);
    return () => {
      window.removeEventListener('monsoonwatch:realtime-status', onStatus);
      window.removeEventListener('monsoonwatch:incident-received', onIncident);
    };
  }, []);
  const incidents = useMonsoonStore(s=>s.incidents); const resources = useMonsoonStore(s=>s.resources); const teams = useMonsoonStore(s=>s.rescueTeams);
  const zones = useMonsoonStore(s=>s.hazardZones); const shelters = useMonsoonStore(s=>s.shelters); const predictions = useMonsoonStore(s=>s.predictions);
  const vulnerabilities = useMonsoonStore(s=>s.vulnerabilities); const dataSources = useMonsoonStore(s=>s.dataSources);
  const updatePriority = useMonsoonStore(s=>s.updateIncidentPriority); const updateStatus = useMonsoonStore(s=>s.updateIncidentStatus); const addNote = useMonsoonStore(s=>s.addIncidentNote);
  const allocate = useMonsoonStore(s=>s.allocateResourceToIncident); const release = useMonsoonStore(s=>s.releaseResource); const setResource = useMonsoonStore(s=>s.updateResourceAvailability);
  const advanceTeam = useMonsoonStore(s=>s.advanceRescueTeamProgress); const updateZone = useMonsoonStore(s=>s.updateHazardZoneStatus);
  const updateShelter = useMonsoonStore(s=>s.updateShelterStatus); const triggerDemo = useMonsoonStore(s=>s.triggerFullDemoScenario); const resetDemo = useMonsoonStore(s=>s.resetDemo);
  const demo = useMonsoonStore(s=>s.isDemoMode); const cascade = useMemo(()=>buildCascadeNetwork(selectedHazard,{severityBoost:'elevated',isSimulation:true}),[selectedHazard]);
  const active = incidents.filter(i=>!['RESOLVED','DISMISSED'].includes(i.status)); const selected = incidents.find(i=>i.id===selectedIncident) ?? active[0];
  const assignedResourceIds = useMemo(() => new Set(incidents.filter(i => !['RESOLVED','DISMISSED'].includes(i.status)).flatMap(i => i.assignedResourceIds)), [incidents]);
  const recommended = useMemo(() => selected ? recommendResource(selected, resources, assignedResourceIds) : null, [selected, resources, assignedResourceIds]);
  const counts = [{label:'Active incidents',value:active.length,icon:AlertTriangle},{label:'SOS requests',value:incidents.filter(i=>i.isSos && !['RESOLVED','DISMISSED'].includes(i.status)).length,icon:Activity},{label:'Available resources',value:resources.filter(r=>r.availability==='AVAILABLE').length,icon:Truck},{label:'Teams operating',value:teams.filter(t=>!['Available','Unavailable','Operation completed'].includes(t.status)).length,icon:Users}];
  const nav: {id:typeof tab;label:string}[]=[{id:'overview',label:'Overview'},{id:'incidents',label:'Incidents'},{id:'resources',label:'Resources & dispatch'},{id:'intelligence',label:'Risk & shelters'}];
  return <div className="min-h-screen -m-4 sm:-m-6 bg-midnight text-slate-100">
    <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-midnight/95 backdrop-blur-xl">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-10 w-10 shrink-0 rounded-xl bg-cyan-400 text-slate-950 font-black grid place-items-center">MW</div>
          <div className="min-w-0">
            <div className="font-bold tracking-wide text-sm sm:text-base">RAKSHAQ <span className="text-cyan-300">/ RESPONDER</span></div>
            <div className="text-xs text-slate-400">Emergency operations workspace</div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span title={demo ? 'Demo data is local to this browser origin' : 'Supabase Realtime subscription state'} className={`text-[11px] border rounded-full px-3 py-1.5 ${demo ? 'text-amber-300 border-amber-700/70 bg-amber-950/30' : realtimeStatus==='CONNECTED' ? 'text-emerald-300 border-emerald-700/70 bg-emerald-950/30' : realtimeStatus==='ERROR' ? 'text-red-300 border-red-700/70 bg-red-950/30' : 'text-amber-300 border-amber-700/70 bg-amber-950/30'}`}>{demo ? 'DEMO MODE' : `SYNC ${realtimeStatus}`}</span>
          {!demo && <span className="hidden lg:inline text-[11px] text-slate-500">{lastRealtimeUpdate ? `Updated ${lastRealtimeUpdate}` : 'Awaiting incident updates'}</span>}
          {demo && <>
            <button onClick={triggerDemo} className="text-xs bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold rounded-lg px-3 py-2 flex items-center gap-1.5"><Play size={14}/> Run demo</button>
            <button onClick={resetDemo} className="text-xs bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg px-3 py-2 flex items-center gap-1.5"><RotateCcw size={14}/> Reset</button>
          </>}
          <Link to="/responder/shield" className="text-xs bg-cyan-400/10 hover:bg-cyan-400/20 border border-cyan-400/40 text-cyan-200 font-semibold rounded-lg px-3 py-2 flex items-center gap-1.5"><ShieldCheck size={14}/> S.H.I.E.L.D.</Link>
          <Link to="/" className="text-xs text-slate-300 hover:text-white border border-slate-700 hover:border-slate-500 rounded-lg px-3 py-2 flex items-center gap-1.5"><ArrowLeft size={14}/> Citizen portal</Link>
        </div>
      </div>
      <nav aria-label="Responder sections" className="max-w-[1440px] mx-auto px-4 sm:px-6 pb-3 flex gap-1.5 overflow-x-auto">
        {nav.map(n=><button key={n.id} onClick={()=>setTab(n.id)} aria-current={tab===n.id?'page':undefined} className={`whitespace-nowrap text-xs px-3.5 py-2 rounded-lg transition-colors ${tab===n.id?'bg-slate-100 text-slate-950 font-bold shadow-sm':'text-slate-400 hover:text-white hover:bg-slate-800/80'}`}>{n.label}</button>)}
      </nav>
    </header>
    <main className="max-w-[1440px] mx-auto p-4 sm:p-6 space-y-5">
      {tab==='overview' && <><div><h1 className="text-2xl font-bold">Operations overview</h1><p className="text-sm text-slate-400">Shared operational state · Updated from application store</p></div><div className="grid grid-cols-2 xl:grid-cols-4 gap-3">{counts.map(c=><div className={panel} key={c.label}><div className="flex justify-between text-slate-400 text-xs"><span>{c.label}</span><c.icon size={17}/></div><div className="text-3xl font-bold mt-2">{c.value}</div></div>)}</div><div className="grid xl:grid-cols-[1.6fr_1fr] gap-4"><div className="space-y-3"><h2 className="font-bold">Geospatial operating picture</h2><MonsoonMap incidents={incidents} hazardZones={zones} shelters={shelters} rescueTeams={teams} showRescueTeams darkTheme heightClass="h-[480px]" onSelectIncident={i=>{setSelectedIncident(i.id);setTab('incidents')}}/></div><div className="space-y-3"><h2 className="font-bold">Priority queue</h2>{active.slice(0,6).map(i=><button onClick={()=>{setSelectedIncident(i.id);setTab('incidents')}} key={i.id} className={`${panel} w-full text-left hover:border-cyan-500`}><div className="flex justify-between gap-2"><b className="text-sm">{i.title}</b><PriorityBadge priority={i.priority}/></div><p className="text-xs text-slate-400 mt-1">{i.id} · {i.location}</p><div className="mt-2"><StatusBadge status={i.status}/></div></button>)}{active.length===0&&<p className="text-slate-400 text-sm">No active incidents.</p>}</div></div></>}
      {tab==='incidents' && <><h1 className="text-2xl font-bold">Incident management</h1><div className="grid xl:grid-cols-[1.15fr_1fr] gap-4"><div className="space-y-2 max-h-[680px] overflow-auto">{incidents.map(i=><button key={i.id} onClick={()=>setSelectedIncident(i.id)} className={`${panel} w-full text-left ${selected?.id===i.id?'border-cyan-400':''}`}><div className="flex flex-wrap justify-between gap-2"><b>{i.title}</b><PriorityBadge priority={i.priority}/></div><div className="text-xs text-slate-400 mt-1">{i.id} · {i.location} {i.isSos?'· SOS':''}</div><div className="mt-2"><StatusBadge status={i.status}/></div></button>)}</div>{selected&&<section className={`${panel} space-y-3`}><h2 className="text-lg font-bold">{selected.title}</h2><p className="text-xs text-slate-400">{selected.id} · {selected.location}</p><p className="text-sm">{selected.description}</p><div className="grid sm:grid-cols-2 gap-3"><label className="text-xs">Priority<select value={selected.priority} onChange={e=>updatePriority(selected.id,e.target.value as IncidentPriority)} className="block w-full mt-1 bg-slate-900 border border-slate-600 rounded p-2">{(['LOW','MODERATE','IMPORTANT','HIGH','CRITICAL'] as IncidentPriority[]).map(x=><option key={x}>{x}</option>)}</select></label><label className="text-xs">Status<select value={selected.status} onChange={e=>updateStatus(selected.id,e.target.value as IncidentStatus,'Updated in command center')} className="block w-full mt-1 bg-slate-900 border border-slate-600 rounded p-2">{(['REPORTED','UNDER_REVIEW','VERIFIED','DISPATCHED','ON_SCENE','RESOLVED','DISMISSED'] as IncidentStatus[]).map(x=><option key={x}>{x}</option>)}</select></label></div><label className="text-xs block">Internal note<textarea value={note} onChange={e=>setNote(e.target.value)} className="block w-full mt-1 bg-slate-900 border border-slate-600 rounded p-2" rows={2}/></label><button onClick={()=>{if(note.trim()){addNote(selected.id,note.trim(),false);setNote('')}}} className="bg-cyan-400 text-slate-950 rounded px-3 py-2 text-sm font-bold">Add internal note</button><div className="rounded-lg border border-cyan-800 bg-cyan-950/30 p-3"><div className="flex items-center justify-between gap-2"><h3 className="font-semibold text-sm">Dispatch recommendation</h3><span className="text-[10px] uppercase tracking-wide text-cyan-300">Human approval required</span></div>{recommended ? <><p className="text-sm mt-2"><b>{recommended.resource.name}</b> · {recommended.resource.resourceType.replaceAll('_',' ')}</p><p className="text-xs text-slate-300 mt-1">Nearest available unit in the preferred capability group · approx. {recommended.distance.toFixed(1)} km straight-line distance from incident.</p><button onClick={()=>allocate(recommended.resource.id,selected.id)} className="mt-3 bg-cyan-400 text-slate-950 rounded px-3 py-2 text-xs font-bold">Confirm recommended assignment</button></> : <p className="text-xs text-amber-200 mt-2">No available resource is currently listed. Check resource availability or request external assistance.</p>}<p className="text-[11px] text-slate-500 mt-2">Recommendation uses the configured demo resource inventory, incident keywords and straight-line distance. It is not a live vehicle-routing ETA or an automatic dispatch.</p></div><div><h3 className="font-semibold text-sm mb-2">Or manually assign an available resource</h3><div className="flex flex-wrap gap-2">{resources.filter(r=>r.availability==='AVAILABLE'&&!r.assignedIncidentId&&!assignedResourceIds.has(r.id)).map(r=><button key={r.id} onClick={()=>allocate(r.id,selected.id)} className="border border-slate-600 rounded px-2 py-1 text-xs hover:border-cyan-400">+ {r.name}</button>)}</div></div><div><h3 className="font-semibold text-sm mb-2">Activity timeline</h3>{selected.timeline.map(a=><p key={a.id} className="text-xs text-slate-400 border-l border-slate-600 pl-3 mb-2">{a.action} · {new Date(a.timestamp).toLocaleString()}</p>)}</div></section>}</div></>}
      {tab==='resources'&&<ResourceShortagePanel />}
      
      
      {tab==='intelligence'&&<><h1 className="text-2xl font-bold">Predictive intelligence & cascade network</h1><div className={`${panel} flex flex-wrap items-center gap-3`}><label className="text-sm">Primary hazard<select value={selectedHazard} onChange={e=>setSelectedHazard(e.target.value as HazardId)} className="ml-2 bg-slate-900 border border-slate-600 rounded p-2">{Object.values(HAZARD_REGISTRY).map(h=><option key={h.id} value={h.id}>{h.name.en}</option>)}</select></label><span className="text-xs text-amber-300">Scenario simulation · not a live forecast</span></div><div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">{cascade.nodes.map(n=><article className={`${panel} border-l-4 border-l-cyan-400`} key={n.id}><div className="flex justify-between gap-2"><b>{n.label}</b><RiskBadge level={n.riskLevel}/></div><p className="text-xs text-slate-400 mt-2">{n.status} · {n.geographicRelevance}</p><p className="text-xs mt-2">Confidence: {n.confidence} · {n.impactWindow}</p></article>)}</div><h2 className="font-bold mt-4">Causal relationships</h2><div className="space-y-2">{cascade.edges.map(e=><article key={e.id} className={panel}><b className="text-sm">{e.source} → {e.target}</b><p className="text-xs text-slate-400 mt-1">{e.explanation}</p><p className="text-xs text-cyan-300 mt-1">{e.relationshipType} · Conditional likelihood: {e.likelihood}</p></article>)}</div><h2 className="font-bold mt-4">Zone predictions</h2><div className="grid md:grid-cols-2 gap-3">{predictions.map(p=><article key={p.id} className={panel}><div className="flex justify-between"><b>{p.geographicArea}</b><RiskBadge level={p.riskLevel}/></div><p className="text-xs mt-2">Score: {p.probability??'Unavailable'} · Confidence: {p.confidence}</p><p className="text-xs text-slate-300 mt-1">{p.impactWindowLabel}</p><p className="text-xs text-slate-400 mt-2">{p.contributingFactors.map(f=>`${f.factor}: ${f.detail}`).join(' · ')}</p><p className="text-xs text-amber-300 mt-2">{p.limitations}</p><ProvenanceBadge provenance={p.dataProvenance}/></article>)}</div><div className="grid md:grid-cols-2 gap-3 mt-4">{vulnerabilities.map(v=><article key={v.id} className={panel}><b>{v.locationName}</b><p className="text-xs text-slate-400">{v.facilityType} · {v.geographicArea}</p><p className="text-sm mt-1">Priority: <b>{v.priority}</b> · Composite: {v.compositeScore.toFixed(2)}</p><p className="text-xs text-slate-400 mt-1">{v.explanation}</p></article>)}</div></>}
      {tab==='resources'&&<><div><h1 className="text-2xl font-bold">Field operations</h1><p className="text-sm text-slate-400 mt-1">Manage units and monitor rescue-team status in one place.</p></div><div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">{resources.map(r=><article key={r.id} className={panel}><div className="flex justify-between"><b>{r.name}</b><span className="text-xs text-cyan-300">{r.availability}</span></div><p className="text-xs text-slate-400 mt-1">{r.resourceType.replaceAll('_',' ')} · {r.currentLocation}</p><p className="text-xs mt-2">{r.assignedIncidentId?`Assigned: ${r.assignedIncidentId}`:'No active assignment'}</p><div className="mt-3">{r.assignedIncidentId?<button onClick={()=>release(r.id)} className="text-xs bg-amber-500 text-slate-950 rounded px-2 py-1">Release resource</button>:<select aria-label={`Availability for ${r.name}`} value={r.availability} onChange={e=>setResource(r.id,e.target.value as ResourceAvailability)} className="text-xs bg-slate-900 border border-slate-600 rounded p-1">{(['AVAILABLE','MAINTENANCE','UNAVAILABLE'] as ResourceAvailability[]).map(v=><option key={v}>{v}</option>)}</select>}</div></article>)}</div><h2 className="font-bold mt-5">Rescue teams</h2><p className="text-xs text-amber-300 mb-3">Team locations are demo/manual check-ins, not live GPS tracking.</p><div className="grid md:grid-cols-2 gap-3">{teams.map(t=><article className={panel} key={t.id}><div className="flex justify-between"><b>{t.name}</b><span className="text-xs text-cyan-300">{t.status}</span></div><p className="text-xs text-slate-400">{t.id} · {t.currentLocationLabel}</p><p className="text-xs text-slate-400">{t.locationSource} · {new Date(t.lastUpdated).toLocaleString()}</p><p className="text-xs mt-1">Incident: {t.assignedIncidentId??'Unassigned'} {t.etaMinutes?`· ETA ${t.etaMinutes} min`:''}</p><select value={t.status} onChange={e=>advanceTeam(t.id,e.target.value as RescueStatus)} className="mt-2 w-full bg-slate-900 border border-slate-600 rounded p-2 text-xs">{(['Available','Assigned','Preparing','Dispatched','En route','On scene','Operation completed','Returning','Unavailable'] as RescueStatus[]).map(x=><option key={x}>{x}</option>)}</select></article>)}</div></>}
      {tab==='intelligence'&&<><h1 className="text-2xl font-bold">Hazard zones & shelters</h1><h2 className="font-semibold">Hazard zones</h2><div className="grid md:grid-cols-2 gap-3">{zones.map(z=><article key={z.id} className={panel}><div className="flex justify-between"><b>{z.geographicArea}</b><RiskBadge level={z.riskLevel}/></div><p className="text-xs text-slate-400 mt-1">{z.hazardType} · {z.sourceType} · {z.verificationStatus}</p><p className="text-sm mt-2">{z.explanation}</p><div className="flex flex-wrap gap-2 mt-3"><button onClick={()=>updateZone(z.id,'RESPONDER_CONFIRMED',z.isRoadBlocked)} className="text-xs bg-cyan-700 rounded px-2 py-1">Confirm</button><button onClick={()=>updateZone(z.id,'OFFICIALLY_RESTRICTED',true)} className="text-xs bg-red-700 rounded px-2 py-1">Restrict / road blocked</button><button onClick={()=>updateZone(z.id,'DISMISSED',false)} className="text-xs bg-slate-700 rounded px-2 py-1">Dismiss</button></div></article>)}</div><h2 className="font-semibold mt-5">Shelters</h2><div className="grid md:grid-cols-2 gap-3">{shelters.map(s=><article className={panel} key={s.id}><b>{s.name}</b><p className="text-xs text-slate-400">{s.address} · {s.verificationStatus}</p><p className="text-sm mt-2">Occupancy {s.occupancy}/{s.capacity} · {s.operationalStatus}</p><div className="flex flex-wrap gap-2 mt-2"><button onClick={()=>updateShelter(s.id,'OPEN',Math.max(0,s.occupancy-10))} className="text-xs bg-emerald-700 rounded px-2 py-1">-10 occupancy</button><button onClick={()=>updateShelter(s.id,'NEAR_CAPACITY',Math.min(s.capacity,s.occupancy+10))} className="text-xs bg-amber-700 rounded px-2 py-1">+10 occupancy</button><button onClick={()=>updateShelter(s.id,'CLOSED',s.occupancy)} className="text-xs bg-red-700 rounded px-2 py-1">Mark closed</button></div></article>)}</div></>}
      {tab==='intelligence'&&<section className="mt-5"><h2 className="font-bold mb-3">Data source health</h2><div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">{dataSources.map(d=><article className={panel} key={d.id}><div className="flex justify-between gap-2"><b className="text-sm">{d.sourceName}</b><span className="text-[10px] text-cyan-300">{d.status}</span></div><p className="text-xs text-slate-400 mt-1">{d.provider} · {d.temporalResolution}</p><p className="text-xs text-slate-500 mt-1">Last successful update: {d.lastSuccessfulUpdate ? new Date(d.lastSuccessfulUpdate).toLocaleString() : 'Not recorded'}</p></article>)}</div><p className="text-xs text-amber-300 mt-3">No calibrated model-accuracy metrics are available in this build. Predictions are heuristic risk indicators, not official warnings.</p></section>}
    </main>
  </div>;
};
