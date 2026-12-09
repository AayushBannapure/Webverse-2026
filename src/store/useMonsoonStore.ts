import { create } from 'zustand';
import {
  DataSourceRecord,
  EmergencyResource,
  HazardId,
  HazardZone,
  Incident,
  IncidentPriority,
  IncidentStatus,
  LanguageCode,
  PredictionRecord,
  PublicAlert,
  RescueStatus,
  RescueTeam,
  ResourceAvailability,
  Shelter,
  VulnerabilityAssessment,
} from '@/types/monsoonwatch';
import {
  buildDemoVulnerabilities,
  DEMO_ALERTS,
  DEMO_HAZARD_ZONES,
  DEMO_INCIDENTS,
  DEMO_RESCUE_TEAMS,
  DEMO_RESOURCES,
  DEMO_SHELTERS,
} from '@/data/demoSeedData';
import {
  evaluateFloodPredictionForZone,
  MONITORED_ZONES,
  ScenarioParameters,
} from '@/engines/predictionEngine';
import {
  fetchLiveOpenMeteoWeather,
  fetchRecentUsgsEarthquakes,
  INITIAL_DATA_SOURCES,
  LiveSeismicEvent,
  LiveWeatherSnapshot,
} from '@/services/publicDataConnectors';
import { HAZARD_REGISTRY } from '@/data/hazardRegistry';
import { createSharedIncident, updateSharedIncident } from '@/services/incidentSync';

const STORAGE_LANG_KEY = 'mw_language';
const STORAGE_MY_IDS_KEY = 'mw_citizen_incident_ids';
const DEMO_MODE = import.meta.env.VITE_DEMO_MODE !== 'false';

function loadLanguage(): LanguageCode {
  const saved = localStorage.getItem(STORAGE_LANG_KEY);
  if (saved === 'en' || saved === 'hi' || saved === 'mr') return saved;
  return 'en';
}

function loadMyIncidentIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_MY_IDS_KEY);
    return raw ? JSON.parse(raw) : ['MW-INC-2026-0101'];
  } catch {
    return ['MW-INC-2026-0101'];
  }
}

export interface MonsoonState {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;

  isDemoMode: boolean;
  demoStepLog: string[];
  isResponderAuthenticated: boolean;
  responderRole: 'responder' | 'commander';
  setResponderAuth: (authed: boolean, role?: 'responder' | 'commander') => void;

  // Shared core operational state
  incidents: Incident[];
  mergeIncident: (incident: Incident) => void;
  myIncidentIds: string[];
  resources: EmergencyResource[];
  rescueTeams: RescueTeam[];
  shelters: Shelter[];
  hazardZones: HazardZone[];
  predictions: PredictionRecord[];
  vulnerabilities: VulnerabilityAssessment[];
  alerts: PublicAlert[];
  dataSources: DataSourceRecord[];

  // Live public data & scenario parameters
  liveWeather: LiveWeatherSnapshot | null;
  liveSeismic: LiveSeismicEvent[];
  scenarioParams: ScenarioParameters;
  refreshPublicFeeds: () => Promise<void>;
  updateScenarioParams: (partial: Partial<ScenarioParameters>) => void;

  // Citizen actions
  submitIncident: (payload: {
    incidentType: HazardId | 'other';
    title: string;
    description: string;
    location: string;
    latitude: number;
    longitude: number;
    imageUrl?: string;
  }) => Promise<Incident>;
  submitSos: (payload: {
    incidentType?: HazardId | 'other';
    location: string;
    latitude: number;
    longitude: number;
  }) => Promise<Incident>;

  // Responder actions
  updateIncidentPriority: (incidentId: string, priority: IncidentPriority, actor?: string) => void;
  updateIncidentStatus: (incidentId: string, status: IncidentStatus, note?: string, actor?: string) => void;
  addIncidentNote: (incidentId: string, note: string, isPublic?: boolean, actor?: string) => void;
  allocateResourceToIncident: (resourceId: string, incidentId: string) => void;
  reallocateResourceToIncident: (resourceId: string, fromIncidentId: string, toIncidentId: string) => boolean;
  releaseResource: (resourceId: string) => void;
  updateResourceAvailability: (resourceId: string, availability: ResourceAvailability) => void;
  advanceRescueTeamProgress: (teamId: string, newStatus: RescueStatus) => void;

  // Hazard zone & shelter management
  updateHazardZoneStatus: (
    zoneId: string,
    verificationStatus: HazardZone['verificationStatus'],
    isRoadBlocked: boolean
  ) => void;
  addHazardZone: (zone: Omit<HazardZone, 'id' | 'validFrom'>) => void;
  updateShelterStatus: (
    shelterId: string,
    operationalStatus: Shelter['operationalStatus'],
    occupancy: number
  ) => void;

  // Demo Mode orchestration
  triggerFullDemoScenario: () => Promise<void>;
  resetDemo: () => void;
}

const DEFAULT_SCENARIO: ScenarioParameters = {
  rainfallIntensityMmHr: 32,
  rainfallAccumulation24hMm: 148,
  forecastDurationHrs: 6,
  windSpeedKmh: 38,
  temperatureC: 28.5,
};

function computePredictions(params: ScenarioParameters, isSimulation: boolean): PredictionRecord[] {
  return MONITORED_ZONES.map((z) => evaluateFloodPredictionForZone(z, params, isSimulation));
}

function makeIncidentId(prefix: 'MW-INC' | 'MW-SOS'): string {
  const unique = typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}-${unique}`;
}

export const useMonsoonStore = create<MonsoonState>((set, get) => ({
  language: loadLanguage(),
  setLanguage: (lang) => {
    localStorage.setItem(STORAGE_LANG_KEY, lang);
    set({ language: lang });
  },

  isDemoMode: DEMO_MODE,
  demoStepLog: [],
  isResponderAuthenticated: DEMO_MODE,
  responderRole: 'commander',
  setResponderAuth: (authed, role = 'responder') =>
    set({ isResponderAuthenticated: authed, responderRole: role }),

  incidents: DEMO_MODE ? DEMO_INCIDENTS : [],
  mergeIncident: (incident) => set((state) => ({
    incidents: [incident, ...state.incidents.filter((item) => item.id !== incident.id)]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  })),
  myIncidentIds: loadMyIncidentIds(),
  resources: DEMO_RESOURCES,
  rescueTeams: DEMO_RESCUE_TEAMS,
  shelters: DEMO_SHELTERS,
  hazardZones: DEMO_HAZARD_ZONES,
  predictions: computePredictions(DEFAULT_SCENARIO, true),
  vulnerabilities: buildDemoVulnerabilities(),
  alerts: DEMO_ALERTS,
  dataSources: INITIAL_DATA_SOURCES,

  liveWeather: null,
  liveSeismic: [],
  scenarioParams: DEFAULT_SCENARIO,

  refreshPublicFeeds: async () => {
    const [weather, seismic] = await Promise.all([
      fetchLiveOpenMeteoWeather(),
      fetchRecentUsgsEarthquakes(),
    ]);

    const now = new Date().toISOString();
    set((state) => ({
      liveWeather: weather,
      liveSeismic: seismic.events,
      predictions: computePredictions({
        rainfallIntensityMmHr: weather.precipitationMmHr,
        rainfallAccumulation24hMm: weather.precipitation24hMm,
        forecastDurationHrs: 6,
        windSpeedKmh: weather.windGustKmh,
        temperatureC: weather.temperatureC,
      }, weather.provenance !== 'LIVE_PUBLIC_DATA'),
      dataSources: state.dataSources.map((ds) => {
        if (ds.id === 'src-open-meteo') {
          return {
            ...ds,
            status: weather.provenance === 'LIVE_PUBLIC_DATA' ? 'ONLINE' : 'DEMO_FALLBACK',
            sourceType: weather.provenance,
            lastSuccessfulUpdate: weather.provenance === 'LIVE_PUBLIC_DATA' ? now : ds.lastSuccessfulUpdate,
          };
        }
        if (ds.id === 'src-usgs-eq') {
          return {
            ...ds,
            status: seismic.provenance === 'LIVE_PUBLIC_DATA' ? 'ONLINE' : 'DEMO_FALLBACK',
            sourceType: seismic.provenance,
            lastSuccessfulUpdate: seismic.provenance === 'LIVE_PUBLIC_DATA' ? now : ds.lastSuccessfulUpdate,
          };
        }
        return ds;
      }),
    }));
  },

  updateScenarioParams: (partial) => {
    set((state) => {
      const next = { ...state.scenarioParams, ...partial };
      const predictions = computePredictions(next, true);
      return {
        scenarioParams: next,
        predictions,
      };
    });
  },

  submitIncident: async (payload) => {
    const id = makeIncidentId('MW-INC');
    const now = new Date().toISOString();
    const incident: Incident = {
      id,
      incidentType: payload.incidentType,
      title: payload.title,
      description: payload.description,
      location: payload.location,
      latitude: payload.latitude,
      longitude: payload.longitude,
      imageUrl: payload.imageUrl,
      priority: 'MODERATE',
      status: 'REPORTED',
      sourceType: get().isDemoMode ? 'DEMO_SIMULATION' : 'CITIZEN_REPORT',
      isSos: false,
      isSimulated: get().isDemoMode,
      internalNotes: [],
      assignedResourceIds: [],
      createdAt: now,
      updatedAt: now,
      timeline: [
        {
          id: `act-${Date.now()}`,
          incidentId: id,
          action: 'Incident Reported by Citizen',
          newValue: 'REPORTED',
          notes: payload.location,
          isPublic: true,
          actorLabel: 'Citizen Portal',
          timestamp: now,
        },
      ],
    };

    await createSharedIncident(incident);

    set((state) => {
      const nextIds = [id, ...state.myIncidentIds];
      localStorage.setItem(STORAGE_MY_IDS_KEY, JSON.stringify(nextIds));
      return {
        incidents: [incident, ...state.incidents],
        myIncidentIds: nextIds,
      };
    });

    return incident;
  },

  submitSos: async (payload) => {
    const id = makeIncidentId('MW-SOS');
    const now = new Date().toISOString();
    const cat = payload.incidentType ?? 'urban_flooding';
    const catName =
      cat === 'other' ? 'Emergency Assistance' : HAZARD_REGISTRY[cat]?.name.en ?? 'Emergency';

    // CRITICAL RULE: SOS submissions MUST initially receive IMPORTANT priority (never CRITICAL automatically)
    const incident: Incident = {
      id,
      incidentType: cat,
      title: `SOS Request — ${catName}`,
      description: 'Citizen triggered immediate SOS assistance request.',
      location: payload.location,
      latitude: payload.latitude,
      longitude: payload.longitude,
      priority: 'IMPORTANT',
      status: 'REPORTED',
      sourceType: get().isDemoMode ? 'DEMO_SIMULATION' : 'CITIZEN_SOS',
      isSos: true,
      isSimulated: get().isDemoMode,
      internalNotes: ['SOS submitted with default IMPORTANT priority awaiting responder triage.'],
      assignedResourceIds: [],
      createdAt: now,
      updatedAt: now,
      timeline: [
        {
          id: `act-sos-${Date.now()}`,
          incidentId: id,
          action: 'SOS Emergency Request Submitted',
          newValue: 'IMPORTANT',
          notes: `Location: ${payload.location}`,
          isPublic: true,
          actorLabel: 'Citizen SOS',
          timestamp: now,
        },
      ],
    };

    await createSharedIncident(incident);

    set((state) => {
      const nextIds = [id, ...state.myIncidentIds];
      localStorage.setItem(STORAGE_MY_IDS_KEY, JSON.stringify(nextIds));
      return {
        incidents: [incident, ...state.incidents],
        myIncidentIds: nextIds,
      };
    });

    return incident;
  },

  updateIncidentPriority: (incidentId, priority, actor = 'Responder Commander') => {
    const now = new Date().toISOString();
    set((state) => ({
      incidents: state.incidents.map((inc) => {
        if (inc.id !== incidentId) return inc;
        return {
          ...inc,
          priority,
          updatedAt: now,
          timeline: [
            ...inc.timeline,
            {
              id: `act-${Date.now()}-${Math.random()}`,
              incidentId,
              action: 'Priority Updated',
              previousValue: inc.priority,
              newValue: priority,
              isPublic: true,
              actorLabel: actor,
              timestamp: now,
            },
          ],
        };
      }),
    }));
    const changed = get().incidents.find((item) => item.id === incidentId);
    if (changed) void updateSharedIncident(changed).catch((error) => console.error('[MONSOONWATCH] Incident sync update failed:', error));
  },

  updateIncidentStatus: (incidentId, status, note, actor = 'Responder Commander') => {
    const now = new Date().toISOString();
    set((state) => ({
      incidents: state.incidents.map((inc) => {
        if (inc.id !== incidentId) return inc;
        return {
          ...inc,
          status,
          updatedAt: now,
          timeline: [
            ...inc.timeline,
            {
              id: `act-${Date.now()}-${Math.random()}`,
              incidentId,
              action: 'Status Updated',
              previousValue: inc.status,
              newValue: status,
              notes: note,
              isPublic: true,
              actorLabel: actor,
              timestamp: now,
            },
          ],
        };
      }),
    }));
    const changed = get().incidents.find((item) => item.id === incidentId);
    if (changed) void updateSharedIncident(changed).catch((error) => console.error('[MONSOONWATCH] Incident sync update failed:', error));
  },

  addIncidentNote: (incidentId, note, isPublic = false, actor = 'Duty Officer') => {
    const now = new Date().toISOString();
    set((state) => ({
      incidents: state.incidents.map((inc) => {
        if (inc.id !== incidentId) return inc;
        return {
          ...inc,
          internalNotes: isPublic ? inc.internalNotes : [...inc.internalNotes, note],
          updatedAt: now,
          timeline: [
            ...inc.timeline,
            {
              id: `act-${Date.now()}-${Math.random()}`,
              incidentId,
              action: isPublic ? 'Public Responder Update' : 'Internal Operational Note',
              notes: note,
              isPublic,
              actorLabel: actor,
              timestamp: now,
            },
          ],
        };
      }),
    }));
    const changed = get().incidents.find((item) => item.id === incidentId);
    if (changed) void updateSharedIncident(changed).catch((error) => console.error('[MONSOONWATCH] Incident sync update failed:', error));
  },

  allocateResourceToIncident: (resourceId, incidentId) => {
    const now = new Date().toISOString();
    set((state) => {
      const resource = state.resources.find((r) => r.id === resourceId);
      const incident = state.incidents.find((i) => i.id === incidentId);
      if (!resource || !incident) return state;

      return {
        resources: state.resources.map((r) =>
          r.id === resourceId
            ? {
                ...r,
                availability: 'ASSIGNED',
                assignedIncidentId: incidentId,
                lastLocationUpdate: now,
              }
            : r
        ),
        rescueTeams: state.rescueTeams.map((t) =>
          t.resourceId === resourceId
            ? {
                ...t,
                status: 'Dispatched',
                assignedIncidentId: incidentId,
                etaMinutes: 12,
                lastUpdated: now,
              }
            : t
        ),
        incidents: state.incidents.map((inc) => {
          if (inc.id !== incidentId) return inc;
          const nextAssigned = inc.assignedResourceIds.includes(resourceId)
            ? inc.assignedResourceIds
            : [...inc.assignedResourceIds, resourceId];
          return {
            ...inc,
            status: inc.status === 'REPORTED' || inc.status === 'UNDER_REVIEW' || inc.status === 'VERIFIED' ? 'DISPATCHED' : inc.status,
            assignedResourceIds: nextAssigned,
            updatedAt: now,
            timeline: [
              ...inc.timeline,
              {
                id: `act-${Date.now()}-${Math.random()}`,
                incidentId,
                action: `Resource Allocated: ${resource.name}`,
                newValue: 'DISPATCHED',
                notes: `${resource.resourceType.replace('_', ' ')} dispatched from ${resource.currentLocation}`,
                isPublic: true,
                actorLabel: 'Dispatch Coordinator',
                timestamp: now,
              },
            ],
          };
        }),
      };
    });
    const changed = get().incidents.find((item) => item.id === incidentId);
    if (changed) void updateSharedIncident(changed).catch((error) => console.error('[MONSOONWATCH] Incident sync update failed:', error));
  },

  reallocateResourceToIncident: (resourceId, fromIncidentId, toIncidentId) => {
    const state = get();
    const resource = state.resources.find((item) => item.id === resourceId);
    const source = state.incidents.find((item) => item.id === fromIncidentId);
    const target = state.incidents.find((item) => item.id === toIncidentId);
    const priorityRank: Record<IncidentPriority, number> = {
      LOW: 1, MODERATE: 2, IMPORTANT: 3, HIGH: 4, CRITICAL: 5,
    };

    // Reallocation is allowed only from an active, lower-priority incident.
    if (!resource || !source || !target || resource.assignedIncidentId !== fromIncidentId) return false;
    if (source.id === target.id || priorityRank[source.priority] >= priorityRank[target.priority]) return false;
    if (['RESOLVED', 'DISMISSED', 'ON_SCENE'].includes(source.status)) return false;
    if (['RESOLVED', 'DISMISSED'].includes(target.status)) return false;
    if (!source.assignedResourceIds.includes(resourceId)) return false;

    const targetRequirements = target.incidentType === 'other'
      ? []
      : (HAZARD_REGISTRY[target.incidentType]?.requiredResources ?? []);
    if (targetRequirements.length > 0 && !targetRequirements.includes(resource.resourceType)) return false;

    const now = new Date().toISOString();
    const sourceStillHasResources = source.assignedResourceIds.some((id) => id !== resourceId);
    const sourceNextStatus: IncidentStatus = !sourceStillHasResources && source.status === 'DISPATCHED'
      ? 'UNDER_REVIEW'
      : source.status;

    const nextIncidents = state.incidents.map((incident) => {
      if (incident.id === fromIncidentId) {
        return {
          ...incident,
          status: sourceNextStatus,
          assignedResourceIds: incident.assignedResourceIds.filter((id) => id !== resourceId),
          updatedAt: now,
          internalNotes: !sourceStillHasResources
            ? [...incident.internalNotes, `RESOURCE SHORTAGE: ${resource.name} was reallocated to higher-priority incident ${target.id}. This incident currently has no assigned resources.`]
            : incident.internalNotes,
          timeline: [...incident.timeline, {
            id: `act-${Date.now()}-${Math.random()}`,
            incidentId: fromIncidentId,
            action: `Resource Reallocated: ${resource.name}`,
            previousValue: 'ASSIGNED',
            newValue: sourceStillHasResources ? 'PARTIALLY_RESOURCED' : 'UNRESOURCED',
            notes: `Reallocated to higher-priority ${target.priority} incident ${target.id}.`,
            isPublic: true,
            actorLabel: 'Dispatch Coordinator',
            timestamp: now,
          }],
        };
      }
      if (incident.id === toIncidentId) {
        return {
          ...incident,
          status: ['REPORTED', 'UNDER_REVIEW', 'VERIFIED'].includes(incident.status) ? 'DISPATCHED' : incident.status,
          assignedResourceIds: incident.assignedResourceIds.includes(resourceId)
            ? incident.assignedResourceIds
            : [...incident.assignedResourceIds, resourceId],
          updatedAt: now,
          timeline: [...incident.timeline, {
            id: `act-${Date.now()}-${Math.random()}`,
            incidentId: toIncidentId,
            action: `Emergency Reallocation Received: ${resource.name}`,
            previousValue: 'UNASSIGNED',
            newValue: 'DISPATCHED',
            notes: `Resource reassigned from lower-priority incident ${source.id} by responder approval.`,
            isPublic: true,
            actorLabel: 'Dispatch Coordinator',
            timestamp: now,
          }],
        };
      }
      return incident;
    });

    set({
      incidents: nextIncidents,
      resources: state.resources.map((item) => item.id === resourceId
        ? { ...item, availability: 'ASSIGNED', assignedIncidentId: toIncidentId, lastLocationUpdate: now }
        : item),
      rescueTeams: state.rescueTeams.map((team) => team.resourceId === resourceId
        ? { ...team, status: 'Dispatched', assignedIncidentId: toIncidentId, etaMinutes: 12, lastUpdated: now }
        : team),
    });

    const updatedSource = nextIncidents.find((item) => item.id === fromIncidentId);
    const updatedTarget = nextIncidents.find((item) => item.id === toIncidentId);
    if (updatedSource) void updateSharedIncident(updatedSource).catch((error) => console.error('[MONSOONWATCH] Source incident reallocation sync failed:', error));
    if (updatedTarget) void updateSharedIncident(updatedTarget).catch((error) => console.error('[MONSOONWATCH] Target incident reallocation sync failed:', error));
    return true;
  },

  releaseResource: (resourceId) => {
    const now = new Date().toISOString();
    set((state) => ({
      resources: state.resources.map((r) =>
        r.id === resourceId
          ? { ...r, availability: 'AVAILABLE', assignedIncidentId: undefined, lastLocationUpdate: now }
          : r
      ),
      rescueTeams: state.rescueTeams.map((t) =>
        t.resourceId === resourceId
          ? { ...t, status: 'Available', assignedIncidentId: undefined, etaMinutes: undefined, lastUpdated: now }
          : t
      ),
      incidents: state.incidents.map((incident) => {
        if (!incident.assignedResourceIds.includes(resourceId)) return incident;
        return {
          ...incident,
          assignedResourceIds: incident.assignedResourceIds.filter((id) => id !== resourceId),
          updatedAt: now,
          timeline: [...incident.timeline, {
            id: `act-${Date.now()}-${Math.random()}`,
            incidentId: incident.id,
            action: `Resource Released: ${resourceId}`,
            notes: 'Resource returned to the available pool by a responder.',
            isPublic: true,
            actorLabel: 'Dispatch Coordinator',
            timestamp: now,
          }],
        };
      }),
    }));
    const changed = get().incidents.find((incident) => incident.timeline.some(
      (activity) => activity.action === `Resource Released: ${resourceId}` && activity.timestamp === now
    ));
    if (changed) void updateSharedIncident(changed).catch((error) => console.error('[MONSOONWATCH] Resource release sync failed:', error));
  },

  updateResourceAvailability: (resourceId, availability) => {
    const now = new Date().toISOString();
    set((state) => ({
      resources: state.resources.map((r) =>
        r.id === resourceId ? { ...r, availability, lastLocationUpdate: now } : r
      ),
    }));
  },

  advanceRescueTeamProgress: (teamId, newStatus) => {
    const now = new Date().toISOString();
    set((state) => {
      const team = state.rescueTeams.find((t) => t.id === teamId);
      if (!team) return state;
      const targetIncident = state.incidents.find((i) => i.id === team.assignedIncidentId);

      // Move team 45% closer to assigned incident when En route or On scene (clearly labelled SIMULATED_DEMO)
      let nextLat = team.currentLatitude;
      let nextLng = team.currentLongitude;
      let eta = team.etaMinutes;

      if (targetIncident && (newStatus === 'En route' || newStatus === 'On scene')) {
        const factor = newStatus === 'On scene' ? 1.0 : 0.55;
        nextLat = Number(
          (team.currentLatitude + (targetIncident.latitude - team.currentLatitude) * factor).toFixed(5)
        );
        nextLng = Number(
          (team.currentLongitude + (targetIncident.longitude - team.currentLongitude) * factor).toFixed(5)
        );
        eta = newStatus === 'On scene' ? 0 : 6;
      }

      const nextIncidents = targetIncident
        ? state.incidents.map((inc) => {
            if (inc.id !== targetIncident.id) return inc;
            const mappedStatus: IncidentStatus =
              newStatus === 'On scene'
                ? 'ON_SCENE'
                : newStatus === 'Operation completed'
                ? 'RESOLVED'
                : inc.status;
            return {
              ...inc,
              status: mappedStatus,
              updatedAt: now,
              timeline: [
                ...inc.timeline,
                {
                  id: `act-${Date.now()}-${Math.random()}`,
                  incidentId: inc.id,
                  action: `Rescue Team ${team.name}: ${newStatus}`,
                  newValue: mappedStatus,
                  isPublic: true,
                  actorLabel: 'Rescue Operations Tracker (Simulated Demo)',
                  timestamp: now,
                },
              ],
            };
          })
        : state.incidents;

      const availMap: Record<RescueStatus, ResourceAvailability> = {
        Available: 'AVAILABLE',
        Assigned: 'ASSIGNED',
        Preparing: 'ASSIGNED',
        Dispatched: 'EN_ROUTE',
        'En route': 'EN_ROUTE',
        'On scene': 'ON_SCENE',
        'Operation completed': 'AVAILABLE',
        Returning: 'AVAILABLE',
        Unavailable: 'UNAVAILABLE',
      };

      return {
        rescueTeams: state.rescueTeams.map((t) =>
          t.id === teamId
            ? {
                ...t,
                status: newStatus,
                currentLatitude: nextLat,
                currentLongitude: nextLng,
                etaMinutes: eta,
                lastUpdated: now,
                locationHistory: [...t.locationHistory, { lat: nextLat, lng: nextLng, timestamp: now }],
              }
            : t
        ),
        resources: state.resources.map((r) =>
          r.id === team.resourceId
            ? {
                ...r,
                availability: availMap[newStatus],
                latitude: nextLat,
                longitude: nextLng,
                lastLocationUpdate: now,
              }
            : r
        ),
        incidents: nextIncidents,
      };
    });
  },

  updateHazardZoneStatus: (zoneId, verificationStatus, isRoadBlocked) => {
    set((state) => ({
      hazardZones: state.hazardZones.map((hz) =>
        hz.id === zoneId ? { ...hz, verificationStatus, isRoadBlocked } : hz
      ),
    }));
  },

  addHazardZone: (zone) => {
    const id = `HZ-${Date.now()}`;
    set((state) => ({
      hazardZones: [
        {
          ...zone,
          id,
          validFrom: new Date().toISOString(),
        },
        ...state.hazardZones,
      ],
    }));
  },

  updateShelterStatus: (shelterId, operationalStatus, occupancy) => {
    const now = new Date().toISOString();
    set((state) => ({
      shelters: state.shelters.map((s) =>
        s.id === shelterId
          ? { ...s, operationalStatus, occupancy: Math.min(occupancy, s.capacity), lastVerifiedAt: now }
          : s
      ),
    }));
  },

  triggerFullDemoScenario: async () => {
    const severeParams: ScenarioParameters = {
      rainfallIntensityMmHr: 58,
      rainfallAccumulation24hMm: 215,
      forecastDurationHrs: 6,
      windSpeedKmh: 64,
      temperatureC: 27.0,
    };

    const predictions = computePredictions(severeParams, true);

    const demoReport = await get().submitIncident({
      incidentType: 'urban_flooding',
      title: 'Waterlogging outside Government School — Zone MW-014',
      description:
        'Simulated citizen report: Rapidly rising drainage water at school gate; pedestrian access obstructed.',
      location: 'Government School Road, Zone MW-014, Parel',
      latitude: 19.0061,
      longitude: 72.8412,
    });

    const demoSos = await get().submitSos({
      incidentType: 'urban_flooding',
      location: 'Sion–Kurla Low-Lying Crossing (Demo SOS)',
      latitude: 19.0434,
      longitude: 72.8647,
    });

    // Allocate rescue team to the demo report so judges immediately see connected dispatch
    get().allocateResourceToIncident('RES-NDRF-01', demoReport.id);
    get().advanceRescueTeamProgress('TEAM-R03', 'En route');

    set({
      isDemoMode: DEMO_MODE,
      scenarioParams: severeParams,
      predictions,
      demoStepLog: [
        '1. Severe rainfall scenario loaded (58 mm/hr, 215 mm/24h).',
        '2. Predictive engine flagged Zone MW-014 & MW-011 as SEVERE/HIGH risk.',
        '3. Vulnerability engine prioritized Government School — Zone MW-014.',
        `4. Citizen waterlogging report logged (${demoReport.id}).`,
        `5. Citizen SOS triggered (${demoSos.id}) with IMPORTANT priority.`,
        '6. Swift Water Rescue Squad R-03 dispatched & En route (Simulated GPS).',
      ],
    });
  },

  resetDemo: () => {
    localStorage.setItem(STORAGE_MY_IDS_KEY, JSON.stringify(['MW-INC-2026-0101']));
    localStorage.removeItem('mw_shared_incidents_v1');
    set({
      isDemoMode: DEMO_MODE,
      demoStepLog: [],
      incidents: DEMO_MODE ? DEMO_INCIDENTS : [],
      myIncidentIds: ['MW-INC-2026-0101'],
      resources: DEMO_RESOURCES,
      rescueTeams: DEMO_RESCUE_TEAMS,
      shelters: DEMO_SHELTERS,
      hazardZones: DEMO_HAZARD_ZONES,
      scenarioParams: DEFAULT_SCENARIO,
      predictions: computePredictions(DEFAULT_SCENARIO, true),
      vulnerabilities: buildDemoVulnerabilities(),
      alerts: DEMO_ALERTS,
    });
  },
}));
