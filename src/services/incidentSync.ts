import type { RealtimeChannel } from '@supabase/supabase-js';
import type { Incident } from '@/types/monsoonwatch';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

const DEMO_KEY = 'mw_shared_incidents_v1';
const CHANNEL_NAME = 'monsoonwatch-incidents-v1';
const DEMO_MODE = import.meta.env.VITE_DEMO_MODE !== 'false';

function readDemoIncidents(): Incident[] {
  try {
    const raw = localStorage.getItem(DEMO_KEY);
    return raw ? (JSON.parse(raw) as Incident[]) : [];
  } catch {
    return [];
  }
}

function writeDemoIncidents(incidents: Incident[]) {
  // Keep browser storage bounded: inline image previews are not durable media storage.
  const compact = incidents.map((incident) => ({
    ...incident,
    imageUrl: incident.imageUrl?.startsWith('data:') ? undefined : incident.imageUrl,
  }));
  localStorage.setItem(DEMO_KEY, JSON.stringify(compact));
}

function rowToIncident(row: Record<string, any>): Incident {
  return {
    id: row.id,
    incidentType: row.incident_type,
    title: row.title,
    description: row.description,
    location: row.location,
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    imageUrl: row.image_url ?? undefined,
    priority: row.priority,
    status: row.status,
    sourceType: row.source_type,
    isSos: Boolean(row.is_sos),
    isSimulated: Boolean(row.is_simulated),
    reporterSessionId: row.reporter_session_id ?? undefined,
    internalNotes: row.internal_notes ?? [],
    assignedResourceIds: row.assigned_resource_ids ?? [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    timeline: row.timeline ?? [],
  };
}

function incidentToRow(incident: Incident) {
  return {
    id: incident.id,
    incident_type: incident.incidentType,
    title: incident.title,
    description: incident.description,
    location: incident.location,
    latitude: incident.latitude,
    longitude: incident.longitude,
    image_url: incident.imageUrl?.startsWith('data:') ? null : incident.imageUrl ?? null,
    priority: incident.priority,
    status: incident.status,
    source_type: incident.sourceType,
    is_sos: incident.isSos,
    is_simulated: incident.isSimulated,
    reporter_session_id: incident.reporterSessionId ?? null,
    internal_notes: incident.internalNotes,
    assigned_resource_ids: incident.assignedResourceIds,
    created_at: incident.createdAt,
    updated_at: incident.updatedAt,
    timeline: incident.timeline,
  };
}

export async function createSharedIncident(incident: Incident): Promise<void> {
  if (isSupabaseConfigured && supabase && !incident.isSimulated) {
    const { error } = await supabase.from('incidents').insert(incidentToRow(incident));
    if (error) throw new Error(`Incident could not be saved to the shared server: ${error.message}`);
    return;
  }

  if (!incident.isSimulated && !DEMO_MODE) {
    throw new Error('Supabase is not configured. This incident was not saved; contact the app administrator.');
  }
  const existing = readDemoIncidents().filter((item) => item.id !== incident.id);
  writeDemoIncidents([incident, ...existing].slice(0, 500));
}

export async function loadSharedIncidents(): Promise<Incident[]> {
  if (isSupabaseConfigured && supabase && !DEMO_MODE) {
    const { data, error } = await supabase.from('incidents').select('*').order('created_at', { ascending: false }).limit(500);
    if (error) throw new Error(`Could not load shared incidents: ${error.message}`);
    return (data ?? []).map((row) => rowToIncident(row as Record<string, any>));
  }
  return readDemoIncidents();
}

export type IncidentRealtimeStatus = 'CONNECTING' | 'CONNECTED' | 'ERROR' | 'CLOSED';

function publishRealtimeStatus(status: IncidentRealtimeStatus, detail?: string) {
  window.dispatchEvent(new CustomEvent('monsoonwatch:realtime-status', {
    detail: { status, detail, timestamp: new Date().toISOString() },
  }));
}

export function subscribeToSharedIncidents(onIncident: (incident: Incident) => void): () => void {
  if (isSupabaseConfigured && supabase && !DEMO_MODE) {
    publishRealtimeStatus('CONNECTING');
    const channel: RealtimeChannel = supabase
      .channel('monsoonwatch-incidents-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'incidents' }, (payload) => {
        if (payload.eventType === 'DELETE') return;
        const row = payload.new as Record<string, any>;
        if (row?.id) {
          onIncident(rowToIncident(row));
          window.dispatchEvent(new CustomEvent('monsoonwatch:incident-received', {
            detail: { id: row.id, eventType: payload.eventType, timestamp: new Date().toISOString() },
          }));
        }
      })
      .subscribe((status, error) => {
        if (status === 'SUBSCRIBED') publishRealtimeStatus('CONNECTED');
        else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          publishRealtimeStatus('ERROR', error?.message ?? status);
        } else if (status === 'CLOSED') publishRealtimeStatus('CLOSED');
      });
    return () => {
      publishRealtimeStatus('CLOSED');
      void supabase?.removeChannel(channel);
    };
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key !== DEMO_KEY || !event.newValue) return;
    try {
      const incidents = JSON.parse(event.newValue) as Incident[];
      incidents.forEach(onIncident);
    } catch { /* Ignore malformed local demo data. */ }
  };
  window.addEventListener('storage', handleStorage);
  const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL_NAME) : null;
  if (channel) channel.onmessage = (event) => {
    if (event.data?.type === 'incident-upsert' && event.data.incident) onIncident(event.data.incident as Incident);
  };
  return () => {
    window.removeEventListener('storage', handleStorage);
    channel?.close();
  };
}

export async function updateSharedIncident(incident: Incident): Promise<void> {
  if (isSupabaseConfigured && supabase && !incident.isSimulated) {
    const { error } = await supabase.from('incidents').update(incidentToRow(incident)).eq('id', incident.id);
    if (error) throw new Error(`Incident update could not be saved: ${error.message}`);
    return;
  }
  if (!incident.isSimulated && !DEMO_MODE) {
    throw new Error('Supabase is not configured. This incident update was not saved.');
  }
  const current = readDemoIncidents();
  const next = [incident, ...current.filter((item) => item.id !== incident.id)].slice(0, 500);
  writeDemoIncidents(next);
}
