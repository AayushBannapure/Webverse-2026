import * as turf from '@turf/turf';
import {
  ConfidenceLevel,
  ContributingFactor,
  HazardZone,
  PredictionRecord,
  RiskLevel,
  Shelter,
  VulnerabilityAssessment,
} from '@/types/monsoonwatch';

export interface ZoneProfile {
  zoneId: string;
  geographicArea: string;
  centerLat: number;
  centerLng: number;
  elevationM: number;
  drainageCapacityIndex: number; // 0.1 (poor) to 1.0 (good)
  slopeDeg: number;
  historicalIncidents: number;
}

export const MONITORED_ZONES: ZoneProfile[] = [
  {
    zoneId: 'MW-014',
    geographicArea: 'Zone MW-014 · Hindmata–Parel Basin',
    centerLat: 19.0052,
    centerLng: 72.8421,
    elevationM: 6.2,
    drainageCapacityIndex: 0.34,
    slopeDeg: 1.5,
    historicalIncidents: 14,
  },
  {
    zoneId: 'MW-011',
    geographicArea: 'Zone MW-011 · Sion–Kurla Floodplain',
    centerLat: 19.0434,
    centerLng: 72.8647,
    elevationM: 7.8,
    drainageCapacityIndex: 0.38,
    slopeDeg: 2.0,
    historicalIncidents: 11,
  },
  {
    zoneId: 'MW-015',
    geographicArea: 'Zone MW-015 · Andheri Subway Corridor',
    centerLat: 19.1197,
    centerLng: 72.8464,
    elevationM: 11.4,
    drainageCapacityIndex: 0.42,
    slopeDeg: 2.5,
    historicalIncidents: 9,
  },
  {
    zoneId: 'MW-018',
    geographicArea: 'Zone MW-018 · Ghatkopar–Vikhroli Hillside',
    centerLat: 19.0992,
    centerLng: 72.9154,
    elevationM: 48.0,
    drainageCapacityIndex: 0.65,
    slopeDeg: 24.5,
    historicalIncidents: 5,
  },
  {
    zoneId: 'MW-021',
    geographicArea: 'Zone MW-021 · Bandra–Worli Coastal Belt',
    centerLat: 19.0176,
    centerLng: 72.8162,
    elevationM: 9.0,
    drainageCapacityIndex: 0.58,
    slopeDeg: 1.8,
    historicalIncidents: 4,
  },
];

export interface ScenarioParameters {
  rainfallIntensityMmHr: number;
  rainfallAccumulation24hMm: number;
  forecastDurationHrs: number;
  windSpeedKmh: number;
  temperatureC: number;
}

/**
 * Transparent physical-hydrological & multi-hazard scenario scoring engine.
 * Separates probability/score, severity, impact window, and confidence.
 */
export function evaluateFloodPredictionForZone(
  zone: ZoneProfile,
  params: ScenarioParameters,
  isSimulation: boolean
): PredictionRecord {
  const intensityScore = Math.min(params.rainfallIntensityMmHr / 65, 1) * 0.40;
  const accumScore = Math.min(params.rainfallAccumulation24hMm / 220, 1) * 0.30;
  const drainagePenalty = (1 - zone.drainageCapacityIndex) * 0.20;
  const elevationPenalty = (zone.elevationM < 15 ? 1 : 0.25) * 0.10;

  // This is an uncalibrated susceptibility index, not a statistical probability.
  const heuristicIndex = Number(
    Math.min(intensityScore + accumScore + drainagePenalty + elevationPenalty, 0.95).toFixed(2)
  );

  let riskLevel: RiskLevel = 'LOW';
  if (heuristicIndex >= 0.72) riskLevel = 'SEVERE';
  else if (heuristicIndex >= 0.52) riskLevel = 'HIGH';
  else if (heuristicIndex >= 0.30) riskLevel = 'MODERATE';

  const now = new Date();
  // Impact timing is intentionally unavailable until a validated hydrological
  // routing/forecast model can support an area-specific arrival estimate.
  const impactWindowLabel = 'Impact time unavailable';
  const confidence: ConfidenceLevel = 'LOW';

  const factors: ContributingFactor[] = [
    { factor: 'Uncalibrated heuristic susceptibility index', weight: heuristicIndex, detail: `${heuristicIndex.toFixed(2)} (not a probability)` },
    {
      factor: 'Forecast / Observed Rainfall Intensity',
      weight: Number(intensityScore.toFixed(2)),
      detail: `${params.rainfallIntensityMmHr.toFixed(1)} mm/hr`,
    },
    {
      factor: '24-Hour Cumulative Precipitation',
      weight: Number(accumScore.toFixed(2)),
      detail: `${params.rainfallAccumulation24hMm.toFixed(1)} mm`,
    },
    {
      factor: 'Drainage Capacity Deficit',
      weight: Number(drainagePenalty.toFixed(2)),
      detail: `Index ${zone.drainageCapacityIndex.toFixed(2)} (${zone.historicalIncidents} historical flood logs)`,
    },
    {
      factor: 'Low-Lying Terrain Elevation',
      weight: Number(elevationPenalty.toFixed(2)),
      detail: `${zone.elevationM.toFixed(1)} m above sea level`,
    },
  ];

  return {
    id: `PRED-${zone.zoneId}-${Date.now()}`,
    zoneId: zone.zoneId,
    hazardType: 'urban_flooding',
    geographicArea: zone.geographicArea,
    riskLevel,
    probability: null,
    impactWindowLabel,
    confidence,
    modelVersion: 'mw-hydro-susceptibility-v1.2',
    dataProvenance: isSimulation ? 'SIMULATED_DEMONSTRATION_DATA' : 'MODEL_DERIVED_OUTPUT',
    contributingFactors: factors,
    limitations:
      'Transparent physical susceptibility heuristic. Does not replace official IMD/CWC hydrodynamic flood warnings.',
    inputDataTimestamp: now.toISOString(),
    generatedAt: now.toISOString(),
  };
}

/**
 * Vulnerability-aware prioritization engine.
 * Combines hazard risk, facility human exposure, infrastructure importance,
 * and evacuation accessibility into an explainable priority classification.
 */
export function computeVulnerabilityPriority(
  facilityName: string,
  facilityType: VulnerabilityAssessment['facilityType'],
  hazardRisk: RiskLevel,
  exposureLevel: 'LOW' | 'MODERATE' | 'HIGH',
  infrastructureImportance: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL',
  accessibilityScore: 'LOW' | 'MODERATE' | 'HIGH'
): {
  priority: VulnerabilityAssessment['priority'];
  compositeScore: number;
  explanation: string;
} {
  const riskWeights: Record<RiskLevel, number> = { LOW: 1, MODERATE: 2, HIGH: 3, SEVERE: 4 };
  const expWeights = { LOW: 1, MODERATE: 2, HIGH: 3 };
  const infraWeights = { LOW: 1, MODERATE: 2, HIGH: 3, CRITICAL: 4 };
  // Lower accessibility means higher urgency
  const accessPenalty = { HIGH: 1, MODERATE: 2, LOW: 3 };

  const raw =
    riskWeights[hazardRisk] * 0.35 +
    expWeights[exposureLevel] * 0.30 +
    infraWeights[infrastructureImportance] * 0.20 +
    accessPenalty[accessibilityScore] * 0.15;

  const compositeScore = Number((raw / 3.55).toFixed(2));

  let priority: VulnerabilityAssessment['priority'] = 'LOW';
  if (compositeScore >= 0.80) priority = 'CRITICAL';
  else if (compositeScore >= 0.62) priority = 'HIGH';
  else if (compositeScore >= 0.40) priority = 'MODERATE';

  const explanation = `${facilityName} (${facilityType.replace('_', ' ')}) faces ${hazardRisk} hazard risk with ${exposureLevel} estimated human exposure, ${infrastructureImportance} infrastructure importance, and ${accessibilityScore} evacuation accessibility.`;

  return { priority, compositeScore, explanation };
}

export interface ShelterRecommendation {
  shelter: Shelter;
  distanceKm: number;
  routeStatus: 'CLEAR_SUITABLE' | 'CAUTION_NEAR_HAZARD' | 'BLOCKED_HAZARDOUS';
  reason: string;
}

/**
 * Intelligent Evacuation & Shelter Recommendation Engine using Turf.js.
 * Checks straight-line corridor against confirmed blocked/restricted hazard zones
 * so citizens are never knowingly directed through flooded or closed zones.
 */
export function recommendSheltersForLocation(
  originLat: number,
  originLng: number,
  shelters: Shelter[],
  hazardZones: HazardZone[]
): ShelterRecommendation[] {
  const origin = turf.point([originLng, originLat]);

  const blockedZones = hazardZones.filter(
    (z) => z.isRoadBlocked || z.verificationStatus === 'OFFICIALLY_RESTRICTED'
  );
  const cautionZones = hazardZones.filter(
    (z) => !z.isRoadBlocked && (z.riskLevel === 'HIGH' || z.riskLevel === 'SEVERE')
  );

  return shelters
    .filter((s) => s.operationalStatus !== 'CLOSED' && s.operationalStatus !== 'FULL')
    .map((shelter) => {
      const dest = turf.point([shelter.longitude, shelter.latitude]);
      const distanceKm = Number(turf.distance(origin, dest, { units: 'kilometers' }).toFixed(2));
      const corridor = turf.lineString([
        [originLng, originLat],
        [shelter.longitude, shelter.latitude],
      ]);

      let isBlocked = false;
      let blockingZoneName = '';
      for (const bz of blockedZones) {
        const circle = turf.circle([bz.centerLng, bz.centerLat], bz.radiusMeters / 1000, {
          steps: 24,
          units: 'kilometers',
        });
        if (turf.booleanIntersects(corridor, circle)) {
          isBlocked = true;
          blockingZoneName = bz.geographicArea;
          break;
        }
      }

      let isCaution = false;
      let cautionZoneName = '';
      if (!isBlocked) {
        for (const cz of cautionZones) {
          const circle = turf.circle([cz.centerLng, cz.centerLat], cz.radiusMeters / 1000, {
            steps: 24,
            units: 'kilometers',
          });
          if (turf.booleanIntersects(corridor, circle)) {
            isCaution = true;
            cautionZoneName = cz.geographicArea;
            break;
          }
        }
      }

      const seatsLeft = Math.max(0, shelter.capacity - shelter.occupancy);

      if (isBlocked) {
        return {
          shelter,
          distanceKm,
          routeStatus: 'BLOCKED_HAZARDOUS' as const,
          reason: `Direct corridor intersects restricted/blocked zone (${blockingZoneName}). Verify alternate road before travel.`,
        };
      }
      if (isCaution) {
        return {
          shelter,
          distanceKm,
          routeStatus: 'CAUTION_NEAR_HAZARD' as const,
          reason: `${distanceKm} km away · ${seatsLeft} spaces available. Corridor passes near ${cautionZoneName}; exercise caution.`,
        };
      }
      return {
        shelter,
        distanceKm,
        routeStatus: 'CLEAR_SUITABLE' as const,
        reason: `${distanceKm} km away · ${seatsLeft} spaces available · Clear of known blocked corridors.`,
      };
    })
    .sort((a, b) => {
      const rank = { CLEAR_SUITABLE: 0, CAUTION_NEAR_HAZARD: 1, BLOCKED_HAZARDOUS: 2 };
      if (rank[a.routeStatus] !== rank[b.routeStatus]) {
        return rank[a.routeStatus] - rank[b.routeStatus];
      }
      return a.distanceKm - b.distanceKm;
    });
}
