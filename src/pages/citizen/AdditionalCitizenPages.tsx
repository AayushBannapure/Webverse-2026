import React from 'react';
import { useMonsoonStore } from '@/store/useMonsoonStore';
import { HAZARD_REGISTRY } from '@/data/hazardRegistry';
import { Link } from 'react-router-dom';
import { MapPin, Phone, ShieldCheck, Users } from 'lucide-react';

export const MyReportsPage: React.FC = () => {
  const incidents = useMonsoonStore(s => s.incidents);
  const ids = useMonsoonStore(s => s.myIncidentIds);
  const mine = incidents.filter(i => ids.includes(i.id));
  return <section className="space-y-5"><header><h1 className="text-2xl font-extrabold">My emergency reports</h1><p className="text-slate-600 text-sm">Track reports submitted from this browser.</p></header>
    {mine.length ? <div className="grid gap-3">{mine.map(i => <article key={i.id} className="bg-white border rounded-xl p-4"><div className="flex flex-wrap justify-between gap-2"><strong>{i.title}</strong><span className="text-xs rounded-full px-3 py-1 bg-slate-100">{i.status.replaceAll('_',' ')}</span></div><p className="text-sm text-slate-600 mt-1">{i.id} · {i.location}</p><p className="text-sm mt-2">Priority: <b>{i.priority}</b> · Updated {new Date(i.updatedAt).toLocaleString()}</p><ol className="mt-3 border-l-2 border-slate-200 pl-4 space-y-2">{i.timeline.map(a => <li key={a.id} className="text-xs text-slate-600"><b>{a.action}</b> · {new Date(a.timestamp).toLocaleString()}</li>)}</ol></article>)}</div> : <div className="bg-white border rounded-xl p-8 text-center"><p>No reports linked to this browser yet.</p><Link className="text-sky-700 underline" to="/report">Report an emergency</Link></div>}</section>;
};

export const SheltersPage: React.FC = () => {
  const shelters = useMonsoonStore(s => s.shelters);
  return <section className="space-y-5"><header><h1 className="text-2xl font-extrabold">Shelter & safe-place finder</h1><p className="text-sm text-slate-600">Demo locations are clearly marked. Confirm destination status with local authorities before travelling.</p></header><div className="grid md:grid-cols-2 gap-4">{shelters.map(s => <article key={s.id} className="bg-white border rounded-xl p-5 space-y-2"><div className="flex justify-between gap-2"><h2 className="font-bold">{s.name}</h2><span className="text-xs bg-amber-50 text-amber-800 px-2 py-1 rounded h-fit">{s.verificationStatus === 'DEMO_SAMPLE' ? 'DEMO SAMPLE' : s.verificationStatus}</span></div><p className="text-sm text-slate-600 flex gap-2"><MapPin size={16}/>{s.address}</p><p className="text-sm flex gap-2"><Users size={16}/>Capacity {s.occupancy}/{s.capacity}</p><p className="text-sm">Facilities: {s.facilities.join(', ') || 'Not listed'}</p><p className="text-sm">Accessibility: {s.accessibilityInfo}</p><p className="text-sm flex gap-2"><Phone size={16}/>{s.contactDetails}</p><p className="text-xs text-slate-500">Status: {s.operationalStatus} · Verified: {new Date(s.lastVerifiedAt).toLocaleString()}</p><a className="text-sm text-sky-700 underline" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${s.latitude}&mlon=${s.longitude}#map=16/${s.latitude}/${s.longitude}`}>View location on OpenStreetMap</a></article>)}</div></section>;
};

export const SafetyPage: React.FC = () => {
  const language = useMonsoonStore(s => s.language);
  return <section className="space-y-5"><header><h1 className="text-2xl font-extrabold">Safety information</h1><p className="text-sm text-slate-600">General protective guidance. Follow official local warnings and evacuation instructions.</p></header><div className="grid md:grid-cols-2 gap-4">{Object.values(HAZARD_REGISTRY).map(h => <article key={h.id} className="bg-white border rounded-xl p-5"><h2 className="font-bold">{h.name[language]}</h2><p className="text-sm text-slate-600 mt-1">{h.shortDescription[language]}</p><ul className="list-disc pl-5 mt-3 space-y-1">{h.safetyInstructions[language].map(x => <li key={x} className="text-sm">{x}</li>)}</ul></article>)}</div><div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm"><b className="flex gap-2 items-center"><ShieldCheck size={17}/> Emergency notice</b> RakshaQ is not an emergency dispatch service. In India, call 112 for emergency assistance. Do not rely on predicted routes or model estimates in place of official directions.</div></section>;
};
