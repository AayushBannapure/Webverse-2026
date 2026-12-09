import {
  CascadeEdge,
  CascadeNode,
  CascadeRelationship,
  ConfidenceLevel,
  HazardId,
  RiskLevel,
} from '@/types/monsoonwatch';
import { HAZARD_REGISTRY } from '@/data/hazardRegistry';

export const CASCADE_RELATIONSHIPS: CascadeRelationship[] = [
  // Scenario A: Extreme Rainfall -> Urban Flooding -> Road Disruption -> Access Challenges -> Infrastructure Disruption
  {
    id: 'rel-rain-urban-flood',
    primaryHazard: 'extreme_rainfall',
    secondaryHazard: 'urban_flooding',
    relationshipType: 'PHYSICAL_TRIGGER',
    supportingConditions: 'Rainfall > 30 mm/hr or 24h accumulation > 120 mm in low-drainage wards',
    explanation: 'Stormwater runoff exceeds municipal drainage capacity, causing surface waterlogging.',
    baseLikelihood: 'HIGH',
  },
  {
    id: 'rel-rain-river-flood',
    primaryHazard: 'extreme_rainfall',
    secondaryHazard: 'river_flooding',
    relationshipType: 'PHYSICAL_TRIGGER',
    supportingConditions: 'Sustained catchment rainfall > 150 mm over 24–48h',
    explanation: 'Catchment runoff raises river discharge above warning thresholds.',
    baseLikelihood: 'MODERATE',
  },
  {
    id: 'rel-rain-landslide',
    primaryHazard: 'extreme_rainfall',
    secondaryHazard: 'landslide',
    relationshipType: 'PHYSICAL_TRIGGER',
    supportingConditions: 'Antecedent 72h rainfall > 180 mm on slopes > 20°',
    explanation: 'Pore-water pressure rises in saturated hillside soils, reducing shear strength.',
    baseLikelihood: 'MODERATE',
  },
  {
    id: 'rel-urban-flood-road',
    primaryHazard: 'urban_flooding',
    secondaryHazard: 'road_disruption',
    relationshipType: 'ACCESS_DISRUPTION',
    supportingConditions: 'Water depth > 30 cm on arterial roads or underpasses',
    explanation: 'Submerged underpasses and arterial corridors block standard wheeled vehicles.',
    baseLikelihood: 'HIGH',
  },
  {
    id: 'rel-road-access',
    primaryHazard: 'road_disruption',
    secondaryHazard: 'access_challenges',
    relationshipType: 'ACCESS_DISRUPTION',
    supportingConditions: 'Primary ingress/egress corridor flooded or obstructed',
    explanation: 'Ambulances and fire tenders require rerouting, increasing response lead time.',
    baseLikelihood: 'HIGH',
  },
  {
    id: 'rel-urban-flood-infra',
    primaryHazard: 'urban_flooding',
    secondaryHazard: 'infrastructure_failure',
    relationshipType: 'INFRASTRUCTURE_DEPENDENCY',
    supportingConditions: 'Flooding near ground-level transformers or pumping stations',
    explanation: 'Protective feeder shutdowns or water ingress can cause localized power outages.',
    baseLikelihood: 'MODERATE',
  },
  // Scenario B: Earthquake -> Structural Damage -> Fire + Road Disruption -> Access Challenges
  {
    id: 'rel-eq-struct',
    primaryHazard: 'earthquake',
    secondaryHazard: 'structural_damage',
    relationshipType: 'PHYSICAL_TRIGGER',
    supportingConditions: 'Shallow focal depth (<20 km) or Mw >= 5.0 near unreinforced buildings',
    explanation: 'Ground acceleration stresses masonry and older structural frames.',
    baseLikelihood: 'HIGH',
  },
  {
    id: 'rel-struct-fire',
    primaryHazard: 'structural_damage',
    secondaryHazard: 'urban_fire',
    relationshipType: 'COMPOUNDING_STRESS',
    supportingConditions: 'Ruptured gas lines or damaged electrical panels',
    explanation: 'Post-seismic utility damage can ignite secondary structural fires.',
    baseLikelihood: 'MODERATE',
  },
  {
    id: 'rel-struct-road',
    primaryHazard: 'structural_damage',
    secondaryHazard: 'road_disruption',
    relationshipType: 'ACCESS_DISRUPTION',
    supportingConditions: 'Collapsed facades or bridge approach cracks',
    explanation: 'Debris obstructs emergency vehicle corridors.',
    baseLikelihood: 'HIGH',
  },
  {
    id: 'rel-eq-landslide',
    primaryHazard: 'earthquake',
    secondaryHazard: 'landslide',
    relationshipType: 'PHYSICAL_TRIGGER',
    supportingConditions: 'Steep terrain within 50 km of epicenter',
    explanation: 'Seismic shaking destabilizes loose rock and saturated slopes.',
    baseLikelihood: 'MODERATE',
  },
  // Scenario C: Cyclone -> Severe Storm -> Infrastructure Failure -> Power Disruption -> Urban Flooding
  {
    id: 'rel-cyc-storm',
    primaryHazard: 'cyclone',
    secondaryHazard: 'severe_storm',
    relationshipType: 'PHYSICAL_TRIGGER',
    supportingConditions: 'Outer rainbands and gale-force wind field (>62 km/h)',
    explanation: 'Cyclonic circulation drives sustained squalls and treefall.',
    baseLikelihood: 'HIGH',
  },
  {
    id: 'rel-storm-infra',
    primaryHazard: 'severe_storm',
    secondaryHazard: 'infrastructure_failure',
    relationshipType: 'INFRASTRUCTURE_DEPENDENCY',
    supportingConditions: 'Wind gusts > 65 km/h near overhead power distribution',
    explanation: 'Uprooted trees and flying debris damage overhead lines and telecom towers.',
    baseLikelihood: 'HIGH',
  },
  {
    id: 'rel-cyc-flood',
    primaryHazard: 'cyclone',
    secondaryHazard: 'urban_flooding',
    relationshipType: 'PHYSICAL_TRIGGER',
    supportingConditions: 'Storm surge + heavy cyclonic rainband coincidence',
    explanation: 'Coastal surge impedes stormwater outfall, compounding urban inundation.',
    baseLikelihood: 'HIGH',
  },
  // Scenario D: Landslide -> Road Disruption -> Access Challenges
  {
    id: 'rel-land-road',
    primaryHazard: 'landslide',
    secondaryHazard: 'road_disruption',
    relationshipType: 'ACCESS_DISRUPTION',
    supportingConditions: 'Slope failure intersecting hill-road or ghat corridor',
    explanation: 'Debris flow blocks single-access hillside roads, isolating communities.',
    baseLikelihood: 'HIGH',
  },
  // Heatwave -> Infrastructure / Fire
  {
    id: 'rel-heat-infra',
    primaryHazard: 'heatwave',
    secondaryHazard: 'infrastructure_failure',
    relationshipType: 'COMPOUNDING_STRESS',
    supportingConditions: 'Peak cooling demand > grid feeder rating',
    explanation: 'Sustained peak load increases transformer overheating and outage risk.',
    baseLikelihood: 'MODERATE',
  },
  {
    id: 'rel-heat-fire',
    primaryHazard: 'heatwave',
    secondaryHazard: 'urban_fire',
    relationshipType: 'COMPOUNDING_STRESS',
    supportingConditions: 'Low humidity + high ambient temperature',
    explanation: 'Dry vegetation and overloaded cooling circuits elevate fire ignition risk.',
    baseLikelihood: 'MODERATE',
  },
];

const SPECIAL_LABELS: Record<string, string> = {
  road_disruption: 'Road & Corridor Disruption',
  power_disruption: 'Power & Utility Disruption',
  access_challenges: 'Emergency Access Challenges',
  structural_damage: 'Structural Damage',
};

function getNodeLabel(key: string): string {
  if (SPECIAL_LABELS[key]) return SPECIAL_LABELS[key];
  const def = HAZARD_REGISTRY[key as HazardId];
  return def ? def.name.en : key;
}

export interface CascadeGraphResult {
  primaryHazard: HazardId;
  nodes: CascadeNode[];
  edges: CascadeEdge[];
  responderRecommendations: string[];
  isSimulation: boolean;
}

export function buildCascadeNetwork(
  primaryHazard: HazardId,
  options: {
    geographicArea?: string;
    severityBoost?: 'normal' | 'elevated' | 'severe';
    isSimulation?: boolean;
  } = {}
): CascadeGraphResult {
  const area = options.geographicArea ?? 'Mumbai Metropolitan Sector (Zones MW-011 to MW-016)';
  const boost = options.severityBoost ?? 'elevated';
  const isSimulation = options.isSimulation ?? true;

  const rootRisk: RiskLevel =
    boost === 'severe' ? 'SEVERE' : boost === 'elevated' ? 'HIGH' : 'MODERATE';

  const nodesMap = new Map<string, CascadeNode>();
  const edges: CascadeEdge[] = [];

  nodesMap.set(primaryHazard, {
    id: primaryHazard,
    label: getNodeLabel(primaryHazard),
    hazardKey: primaryHazard,
    status: 'ACTIVE',
    riskLevel: rootRisk,
    geographicRelevance: area,
    confidence: 'MODERATE',
    impactWindow: 'Onset: 0–2 hours (Active / Imminent)',
    depth: 0,
  });

  // BFS up to depth 3 to avoid cycles and keep graph clear
  const queue: { key: string; depth: number }[] = [{ key: primaryHazard, depth: 0 }];
  const visitedEdges = new Set<string>();

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current.depth >= 3) continue;

    const outgoing = CASCADE_RELATIONSHIPS.filter((r) => r.primaryHazard === current.key);
    for (const rel of outgoing) {
      if (visitedEdges.has(rel.id)) continue;
      visitedEdges.add(rel.id);

      const nextDepth = current.depth + 1;
      if (!nodesMap.has(rel.secondaryHazard)) {
        const derivedRisk: RiskLevel =
          rel.baseLikelihood === 'HIGH' && rootRisk === 'SEVERE'
            ? 'HIGH'
            : rel.baseLikelihood === 'HIGH'
            ? 'MODERATE'
            : 'LOW';

        const windowByDepth =
          nextDepth === 1
            ? 'Potential window: 1–3 hours'
            : nextDepth === 2
            ? 'Potential window: 2–5 hours'
            : 'Potential window: 4–8 hours';

        const confidence: ConfidenceLevel = nextDepth === 1 ? 'MODERATE' : 'LOW';

        nodesMap.set(rel.secondaryHazard, {
          id: rel.secondaryHazard,
          label: getNodeLabel(rel.secondaryHazard),
          hazardKey: rel.secondaryHazard,
          status: nextDepth === 1 ? 'PROJECTED' : 'POTENTIAL',
          riskLevel: derivedRisk,
          geographicRelevance: area,
          confidence,
          impactWindow: windowByDepth,
          depth: nextDepth,
        });
        queue.push({ key: rel.secondaryHazard, depth: nextDepth });
      }

      edges.push({
        id: rel.id,
        source: rel.primaryHazard,
        target: rel.secondaryHazard,
        relationshipType: rel.relationshipType,
        explanation: `${rel.explanation} (Condition: ${rel.supportingConditions})`,
        likelihood: rel.baseLikelihood,
      });
    }
  }

  const recommendations: string[] = [
    `Pre-position response units outside ${area} primary choke points to prevent isolation from secondary road disruptions.`,
    'Verify backup power readiness at hospitals and designated emergency shelters.',
    'Review and confirm any model-predicted hazard zones before issuing public road-closure advisories.',
  ];

  return {
    primaryHazard,
    nodes: Array.from(nodesMap.values()),
    edges,
    responderRecommendations: recommendations,
    isSimulation,
  };
}
