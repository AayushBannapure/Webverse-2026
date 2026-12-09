import React, { useMemo, useState } from 'react';
import L from 'leaflet';
import { Circle, MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import { Layers, ShieldCheck, Truck, AlertTriangle, Home } from 'lucide-react';
import {
  HazardZone,
  Incident,
  RescueTeam,
  ResourceType,
  Shelter,
} from '@/types/monsoonwatch';
import { ProvenanceBadge, RiskBadge, StatusBadge } from '@/components/shared/StatusBadges';

interface MonsoonMapProps {
  incidents: Incident[];
  hazardZones: HazardZone[];
  shelters: Shelter[];
  rescueTeams?: RescueTeam[];
  showRescueTeams?: boolean;
  heightClass?: string;
  darkTheme?: boolean;
  onSelectIncident?: (incident: Incident) => void;
  onSelectShelter?: (shelter: Shelter) => void;
}

function createPinIcon(bg: string, label: string, border = '#ffffff'): L.DivIcon {
  return L.divIcon({
    className: 'mw-custom-marker',
    html: `<div style="background:${bg};color:#fff;border:2px solid ${border};border-radius:9999px;width:28px;height:28px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;box-shadow:0 2px 8px rgba(0,0,0,0.4);">${label}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
}

const TEAM_ICON_MAP: Record<ResourceType, { bg: string; short: string }> = {
  ambulance: { bg: '#E64B4B', short: 'AMB' },
  fire_truck: { bg: '#EA580C', short: 'FIR' },
  rescue_team: { bg: '#0284C7', short: 'RES' },
  medical_team: { bg: '#7C3AED', short: 'MED' },
  disaster_personnel: { bg: '#0F766E', short: 'NDR' },
  boat_unit: { bg: '#0369A1', short: 'BOT' },
  mobile_command: { bg: '#1E293B', short: 'CMD' },
};

export const MonsoonMap: React.FC<MonsoonMapProps> = ({
  incidents,
  hazardZones,
  shelters,
  rescueTeams = [],
  showRescueTeams = false,
  heightClass = 'h-[460px]',
  darkTheme = false,
  onSelectIncident,
  onSelectShelter,
}) => {
  const [layers, setLayers] = useState({
    hazards: true,
    incidents: true,
    shelters: true,
    rescue: showRescueTeams,
  });

  const icons = useMemo(
    () => ({
      incident: createPinIcon('#E64B4B', '!'),
      sos: createPinIcon('#991B1B', 'SOS', '#FCA5A5'),
      shelter: createPinIcon('#20B98A', 'S'),
    }),
    []
  );

  const riskColors: Record<HazardZone['riskLevel'], string> = {
    LOW: '#20B98A',
    MODERATE: '#F59E0B',
    HIGH: '#EA580C',
    SEVERE: '#E64B4B',
  };

  return (
    <div
      className={`rounded-2xl overflow-hidden border ${
        darkTheme ? 'bg-slateNavy border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
      }`}
    >
      {/* Layer Controls Bar */}
      <div
        className={`px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 border-b text-xs ${
          darkTheme ? 'bg-midnight/70 border-slate-700' : 'bg-slate-50 border-slate-200'
        }`}
      >
        <div className="flex items-center gap-2 font-semibold">
          <Layers className="w-4 h-4 text-intelligenceCyan" aria-hidden="true" />
          <span>Map Layers</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={layers.hazards}
              onChange={(e) => setLayers((l) => ({ ...l, hazards: e.target.checked }))}
              className="rounded accent-intelligenceCyan"
            />
            <span>Hazard Zones ({hazardZones.length})</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={layers.incidents}
              onChange={(e) => setLayers((l) => ({ ...l, incidents: e.target.checked }))}
              className="rounded accent-emergencyRed"
            />
            <span>Incidents ({incidents.length})</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={layers.shelters}
              onChange={(e) => setLayers((l) => ({ ...l, shelters: e.target.checked }))}
              className="rounded accent-successEmerald"
            />
            <span>Shelters ({shelters.length})</span>
          </label>
          {showRescueTeams && (
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={layers.rescue}
                onChange={(e) => setLayers((l) => ({ ...l, rescue: e.target.checked }))}
                className="rounded accent-sky-400"
              />
              <span>Rescue Teams ({rescueTeams.length})</span>
            </label>
          )}
        </div>
      </div>

      {/* Leaflet Map */}
      <div className={`w-full ${heightClass} relative`}>
        <MapContainer
          center={[19.045, 72.855]}
          zoom={12}
          scrollWheelZoom={true}
          className="w-full h-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {layers.hazards &&
            hazardZones
              .filter((z) => z.verificationStatus !== 'DISMISSED')
              .map((zone) => (
                <Circle
                  key={zone.id}
                  center={[zone.centerLat, zone.centerLng]}
                  radius={zone.radiusMeters}
                  pathOptions={{
                    color: riskColors[zone.riskLevel],
                    fillColor: riskColors[zone.riskLevel],
                    fillOpacity: zone.isRoadBlocked ? 0.35 : 0.2,
                    dashArray: zone.verificationStatus === 'MODEL_PREDICTED' ? '6 6' : undefined,
                    weight: 2,
                  }}
                >
                  <Popup>
                    <div className="space-y-1.5 min-w-[210px] text-slate-900">
                      <div className="font-bold text-sm">{zone.geographicArea}</div>
                      <div className="flex flex-wrap gap-1">
                        <RiskBadge level={zone.riskLevel} />
                        <ProvenanceBadge provenance={zone.sourceType} compact />
                      </div>
                      <p className="text-xs text-slate-700">{zone.explanation}</p>
                      <div className="text-[11px] font-semibold text-slate-600">
                        Status: {zone.verificationStatus.replace(/_/g, ' ')}
                        {zone.isRoadBlocked ? ' · ROAD BLOCKED' : ''}
                      </div>
                    </div>
                  </Popup>
                </Circle>
              ))}

          {layers.incidents &&
            incidents.map((inc) => (
              <Marker
                key={inc.id}
                position={[inc.latitude, inc.longitude]}
                icon={inc.isSos ? icons.sos : icons.incident}
                eventHandlers={{
                  click: () => onSelectIncident?.(inc),
                }}
              >
                <Popup>
                  <div className="space-y-1.5 min-w-[200px] text-slate-900">
                    <div className="font-mono text-xs font-bold text-slate-500">{inc.id}</div>
                    <div className="font-bold text-sm">{inc.title}</div>
                    <StatusBadge status={inc.status} />
                    <p className="text-xs text-slate-700">{inc.location}</p>
                    {inc.isSimulated && (
                      <div className="text-[10px] font-mono text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded inline-block">
                        SIMULATED DEMO
                      </div>
                    )}
                  </div>
                </Popup>
              </Marker>
            ))}

          {layers.shelters &&
            shelters.map((shl) => (
              <Marker
                key={shl.id}
                position={[shl.latitude, shl.longitude]}
                icon={icons.shelter}
                eventHandlers={{
                  click: () => onSelectShelter?.(shl),
                }}
              >
                <Popup>
                  <div className="space-y-1 min-w-[210px] text-slate-900">
                    <div className="font-bold text-sm">{shl.name}</div>
                    <div className="text-xs text-slate-600">{shl.address}</div>
                    <div className="text-xs font-semibold text-emerald-800">
                      Available: {Math.max(0, shl.capacity - shl.occupancy)} / {shl.capacity} ({shl.operationalStatus})
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {shl.verificationStatus === 'DEMO_SAMPLE' ? 'Sample Demonstration Shelter' : 'Verified Shelter'}
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}

          {showRescueTeams &&
            layers.rescue &&
            rescueTeams.map((team) => {
              const style = TEAM_ICON_MAP[team.teamType] ?? { bg: '#0284C7', short: 'TEAM' };
              return (
                <Marker
                  key={team.id}
                  position={[team.currentLatitude, team.currentLongitude]}
                  icon={createPinIcon(style.bg, style.short, '#38BDF8')}
                >
                  <Popup>
                    <div className="space-y-1 min-w-[210px] text-slate-900">
                      <div className="font-bold text-sm">{team.name}</div>
                      <div className="text-xs font-semibold text-sky-800">Status: {team.status}</div>
                      {team.assignedIncidentId && (
                        <div className="text-xs font-mono">Assigned: {team.assignedIncidentId}</div>
                      )}
                      <div className="text-[11px] text-slate-600">
                        Source: {team.locationSource === 'SIMULATED_DEMO' ? 'Simulated Demo Coordinates' : 'Authorized GPS'}
                      </div>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
        </MapContainer>
      </div>

      {/* Legend & Provenance Footer */}
      <div
        className={`px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-[11px] border-t ${
          darkTheme ? 'bg-midnight/70 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'
        }`}
      >
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5 text-emergencyRed" aria-hidden="true" />
            Incident / SOS
          </span>
          <span className="inline-flex items-center gap-1">
            <Home className="w-3.5 h-3.5 text-successEmerald" aria-hidden="true" />
            Safe Shelter
          </span>
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-warningAmber" aria-hidden="true" />
            Dashed Circle = Model Predicted · Solid = Confirmed/Restricted
          </span>
          {showRescueTeams && (
            <span className="inline-flex items-center gap-1">
              <Truck className="w-3.5 h-3.5 text-intelligenceCyan" aria-hidden="true" />
              Rescue Units (Simulated GPS labelled)
            </span>
          )}
        </div>
        <span className="font-mono">Basemap: OpenStreetMap (ODbL)</span>
      </div>
    </div>
  );
};
