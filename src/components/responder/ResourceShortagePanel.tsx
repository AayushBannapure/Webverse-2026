import React, { useMemo, useState } from 'react';
import { AlertTriangle, ArrowRightLeft, ShieldAlert } from 'lucide-react';
import { useMonsoonStore } from '@/store/useMonsoonStore';
import type { Incident, IncidentPriority, ResourceType } from '@/types/monsoonwatch';

const panel = 'rounded-xl border border-slate-700 bg-slateNavy p-4';
const activeStatuses = ['REPORTED', 'UNDER_REVIEW', 'VERIFIED', 'DISPATCHED'];
const priorityRank: Record<IncidentPriority, number> = {
  LOW: 1, MODERATE: 2, IMPORTANT: 3, HIGH: 4, CRITICAL: 5,
};

function requiredResourceTypes(incident: Incident): ResourceType[] {
  const text = `${incident.incidentType} ${incident.title} ${incident.description}`.toLowerCase();
  if (/flood|water|boat|waterlog|rain/.test(text)) return ['boat_unit', 'rescue_team', 'fire_truck', 'disaster_personnel'];
  if (/fire|burn|smoke/.test(text)) return ['fire_truck', 'disaster_personnel', 'ambulance'];
  if (/medical|health|injur|ambulance/.test(text)) return ['ambulance', 'medical_team', 'disaster_personnel'];
  if (/earthquake|collapse|building|landslide/.test(text)) return ['rescue_team', 'disaster_personnel', 'ambulance', 'fire_truck'];
  if (/cyclone|storm|wind/.test(text)) return ['disaster_personnel', 'rescue_team', 'fire_truck', 'ambulance'];
  return ['disaster_personnel', 'rescue_team', 'ambulance', 'fire_truck', 'medical_team', 'boat_unit'];
}

function priorityClass(priority: IncidentPriority): string {
  return priority === 'CRITICAL' || priority === 'HIGH' ? 'text-red-300' : 'text-amber-300';
}

export const ResourceShortagePanel: React.FC = () => {
  const incidents = useMonsoonStore((state) => state.incidents);
  const resources = useMonsoonStore((state) => state.resources);
  const reallocate = useMonsoonStore((state) => state.reallocateResourceToIncident);
  const activeIncidents = useMemo(
    () => incidents.filter((incident) => activeStatuses.includes(incident.status))
      .sort((a, b) => priorityRank[b.priority] - priorityRank[a.priority] || a.createdAt.localeCompare(b.createdAt)),
    [incidents],
  );
  const [targetId, setTargetId] = useState('');
  const [feedback, setFeedback] = useState('');
  const target = activeIncidents.find((incident) => incident.id === targetId)
    ?? activeIncidents.find((incident) => incident.priority === 'CRITICAL' || incident.priority === 'HIGH')
    ?? activeIncidents[0];

  const requiredTypes = target ? requiredResourceTypes(target) : [];
  const availableMatches = target
    ? resources.filter((resource) => resource.availability === 'AVAILABLE' && !resource.assignedIncidentId && requiredTypes.includes(resource.resourceType))
    : [];
  const unavailableMatches = target
    ? resources.filter((resource) => requiredTypes.includes(resource.resourceType) && resource.availability !== 'AVAILABLE')
    : [];
  const reallocationCandidates = target
    ? unavailableMatches.flatMap((resource) => {
        const source = activeIncidents.find((incident) => incident.id === resource.assignedIncidentId);
        if (!source || source.id === target.id) return [];
        if (priorityRank[source.priority] >= priorityRank[target.priority]) return [];
        if (['ON_SCENE', 'RESOLVED', 'DISMISSED'].includes(source.status)) return [];
        return [{ resource, source }];
      })
    : [];

  const handleReallocate = (resourceId: string, source: Incident) => {
    if (!target) return;
    const resource = resources.find((item) => item.id === resourceId);
    if (!resource) return;
    const confirmed = window.confirm(
      `Reallocate ${resource.name} from "${source.title}" (${source.priority}) to "${target.title}" (${target.priority})?\n\nThe source incident may be left without any assigned resources.`,
    );
    if (!confirmed) return;
    const success = reallocate(resourceId, source.id, target.id);
    setFeedback(success
      ? `${resource.name} reassigned to ${target.id}. Check the source incident warning below.`
      : 'Reallocation was not completed. The assignment or priority may have changed; refresh the panel and review again.');
  };

  const unresourcedIncidents = activeIncidents.filter((incident) => incident.assignedResourceIds.length === 0 && incident.internalNotes.some((note) => note.startsWith('RESOURCE SHORTAGE:')));

  return <section className="space-y-4">
    <div>
      <h1 className="text-2xl font-bold">Resource shortage & emergency reallocation</h1>
      <p className="mt-1 text-sm text-slate-400">Review unavailable units, identify lower-priority assignments, and request a responder-approved transfer.</p>
    </div>

    {unresourcedIncidents.length > 0 && <div className="rounded-xl border border-amber-600 bg-amber-950/40 p-4" role="alert">
      <div className="flex items-center gap-2 font-bold text-amber-200"><AlertTriangle size={18}/> Incidents currently without assigned resources</div>
      <div className="mt-2 space-y-2">{unresourcedIncidents.map((incident) => <div key={incident.id} className="text-sm text-amber-100">
        <b>{incident.title}</b> · {incident.id} · {incident.priority}
        <div className="text-xs text-amber-200/80">No resources remain assigned after a dispatch change. Review and assign a replacement.</div>
      </div>)}</div>
    </div>}

    <div className="grid sm:grid-cols-3 gap-3">
      <article className={panel}><p className="text-xs text-slate-400">Active incidents</p><p className="mt-1 text-3xl font-bold">{activeIncidents.length}</p></article>
      <article className={panel}><p className="text-xs text-slate-400">Available compatible units</p><p className="mt-1 text-3xl font-bold">{availableMatches.length}</p></article>
      <article className={panel}><p className="text-xs text-slate-400">Potential reallocation candidates</p><p className="mt-1 text-3xl font-bold">{reallocationCandidates.length}</p></article>
    </div>

    <article className={panel}>
      <label className="block text-sm font-semibold" htmlFor="shortage-target">Critical incident requiring resources</label>
      <select id="shortage-target" value={target?.id ?? ''} onChange={(event) => { setTargetId(event.target.value); setFeedback(''); }} className="mt-2 w-full rounded border border-slate-600 bg-slate-900 p-3 text-sm" disabled={activeIncidents.length === 0}>
        {activeIncidents.map((incident) => <option key={incident.id} value={incident.id}>{incident.priority} · {incident.title} · {incident.id}</option>)}
      </select>
      {target && <div className="mt-3 rounded-lg border border-slate-700 bg-slate-900/60 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2"><b>{target.title}</b><span className={`text-xs font-bold ${priorityClass(target.priority)}`}>{target.priority}</span></div>
        <p className="mt-1 text-xs text-slate-400">{target.id} · {target.location}</p>
        <p className="mt-2 text-sm">Assigned resources: <b>{target.assignedResourceIds.length}</b></p>
        <p className="mt-1 text-xs text-slate-400">Resource types considered: {requiredTypes.map((type) => type.replaceAll('_', ' ')).join(', ')}</p>
        {availableMatches.length === 0 && <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-amber-300"><ShieldAlert size={16}/> No compatible units are currently available.</p>}
      </div>}
    </article>

    <article className={panel}>
      <h2 className="font-bold">Unavailable compatible resources & current assignments</h2>
      {unavailableMatches.length === 0 ? <p className="mt-2 text-sm text-slate-400">No unavailable compatible resources are currently recorded for this incident.</p> : <div className="mt-3 space-y-2">
        {unavailableMatches.map((resource) => {
          const source = activeIncidents.find((incident) => incident.id === resource.assignedIncidentId);
          return <div key={resource.id} className="rounded-lg border border-slate-700 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2"><b className="text-sm">{resource.name}</b><span className="text-xs text-amber-300">{resource.availability}</span></div>
            <p className="mt-1 text-xs text-slate-400">{resource.id} · {resource.resourceType.replaceAll('_', ' ')} · {resource.currentLocation}</p>
            {source ? <p className="mt-2 text-sm">Currently assigned to: <b>{source.title}</b></p> : <p className="mt-2 text-sm text-slate-400">No active incident assignment recorded.</p>}
            {source && <p className="text-xs text-slate-400">{source.id} · Priority: <b className={priorityClass(source.priority)}>{source.priority}</b> · Status: {source.status}</p>}
          </div>;
        })}
      </div>}
    </article>

    <article className={panel}>
      <h2 className="font-bold">Responder-approved reallocation options</h2>
      <p className="mt-1 text-xs text-slate-400">Only resources assigned to a lower-priority incident are eligible. Units already on scene or attached to closed incidents are excluded.</p>
      {reallocationCandidates.length === 0 ? <p className="mt-3 text-sm text-slate-400">No eligible lower-priority assignment can be reallocated to this incident.</p> : <div className="mt-3 space-y-3">
        {reallocationCandidates.map(({ resource, source }) => <div key={resource.id} className="rounded-lg border border-amber-700/70 bg-amber-950/20 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2"><div><b className="text-sm">{resource.name}</b><p className="mt-1 text-xs text-slate-400">From: {source.title} · {source.priority}</p></div><ArrowRightLeft className="text-amber-300" size={18}/></div>
          <p className="mt-2 text-xs text-slate-300">To: {target?.title} · {target?.priority}</p>
          <button onClick={() => handleReallocate(resource.id, source)} className="mt-3 rounded bg-amber-400 px-3 py-2 text-sm font-bold text-slate-950 hover:bg-amber-300">Review & reallocate</button>
        </div>)}
      </div>}
      {feedback && <p className="mt-3 rounded border border-cyan-700 bg-cyan-950/30 p-3 text-sm text-cyan-200" role="status">{feedback}</p>}
    </article>

    <p className="text-xs text-slate-500">Simulation notice: incident assignment changes are written to incident records. Resource fleet availability is currently held in the browser's simulated operational store, not a shared fleet database. This workflow does not dispatch real emergency personnel.</p>
  </section>;
};
