import React from 'react';
import { useMonsoonStore } from '@/store/useMonsoonStore';
import { MonsoonMap } from '@/components/map/MonsoonMap';
import { ProvenanceBadge, RiskBadge } from '@/components/shared/StatusBadges';

export const CitizenMapPage: React.FC = () => {
  const incidents = useMonsoonStore((s) => s.incidents);
  const hazardZones = useMonsoonStore((s) => s.hazardZones);
  const shelters = useMonsoonStore((s) => s.shelters);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Citizen Flood & Multi-Hazard Map</h1>
        <p className="text-sm text-slate-600 mt-1">
          View model-predicted risk zones (dashed), responder-confirmed or restricted areas (solid),
          reported incidents, and designated safe shelters.
        </p>
      </div>

      <MonsoonMap
        incidents={incidents}
        hazardZones={hazardZones}
        shelters={shelters}
        showRescueTeams={false}
        heightClass="h-[520px]"
      />

      <div className="grid md:grid-cols-3 gap-4">
        {hazardZones
          .filter((z) => z.verificationStatus !== 'DISMISSED')
          .map((zone) => (
            <div key={zone.id} className="rounded-xl bg-white border border-slate-200 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <RiskBadge level={zone.riskLevel} />
                <ProvenanceBadge provenance={zone.sourceType} compact />
              </div>
              <h2 className="font-bold text-slate-900 text-sm">{zone.geographicArea}</h2>
              <p className="text-xs text-slate-600">{zone.explanation}</p>
              <div className="text-xs font-semibold text-slate-700 pt-1">
                {zone.verificationStatus === 'OFFICIALLY_RESTRICTED'
                  ? 'Officially Restricted / Road Blocked'
                  : zone.verificationStatus === 'RESPONDER_CONFIRMED'
                  ? 'Responder-Confirmed Hazard'
                  : 'Model-Predicted Susceptibility Zone (Not an official closure)'}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
};
