export type LanguageCode = 'en' | 'hi' | 'mr';

export type DataProvenance =
  | 'LIVE_PUBLIC_DATA'
  | 'HISTORICAL_PUBLIC_DATA'
  | 'MODEL_DERIVED_OUTPUT'
  | 'VERIFIED_OBSERVATION'
  | 'SIMULATED_DEMONSTRATION_DATA';

export type HazardCategory =
  | 'weather_hydrological'
  | 'geological'
  | 'human_infrastructure';

export type HazardId =
  | 'urban_flooding'
  | 'river_flooding'
  | 'flash_flood'
  | 'cyclone'
  | 'severe_storm'
  | 'extreme_rainfall'
  | 'heatwave'
  | 'drought'
  | 'lightning'
  | 'landslide'
  | 'earthquake'
  | 'ground_instability'
  | 'urban_fire'
  | 'industrial_accident'
  | 'chemical_incident'
  | 'infrastructure_failure';

export type PredictionMethodologyType =
  | 'PROBABILISTIC_FORECASTING'
  | 'GEOSPATIAL_SUSCEPTIBILITY'
  | 'EVENT_DETECTION'
  | 'IMPACT_ESTIMATION';

export type RiskLevel = 'LOW' | 'MODERATE' | 'HIGH' | 'SEVERE';
export type ConfidenceLevel = 'LOW' | 'MODERATE' | 'HIGH';

export interface HazardDefinition {
  id: HazardId;
  category: HazardCategory;
  name: Record<LanguageCode, string>;
  shortDescription: Record<LanguageCode, string>;
  environmentalIndicators: string[];
  publicDataSources: string[];
  susceptibilityFactors: string[];
  methodologyType: PredictionMethodologyType;
  methodologySummary: string;
  secondaryHazards: HazardId[];
  safetyInstructions: Record<LanguageCode, string[]>;
  requiredResources: ResourceType[];
}

export type IncidentPriority = 'LOW' | 'MODERATE' | 'IMPORTANT' | 'HIGH' | 'CRITICAL';

export type IncidentStatus =
  | 'REPORTED'
  | 'UNDER_REVIEW'
  | 'VERIFIED'
  | 'DISPATCHED'
  | 'ON_SCENE'
  | 'RESOLVED'
  | 'DISMISSED';

export interface IncidentActivity {
  id: string;
  incidentId: string;
  action: string;
  previousValue?: string;
  newValue?: string;
  notes?: string;
  isPublic: boolean;
  actorLabel: string;
  timestamp: string;
}

export interface Incident {
  id: string;
  incidentType: HazardId | 'other';
  title: string;
  description: string;
  location: string;
  latitude: number;
  longitude: number;
  imageUrl?: string;
  priority: IncidentPriority;
  status: IncidentStatus;
  sourceType: 'CITIZEN_REPORT' | 'CITIZEN_SOS' | 'SENSOR_TRIGGER' | 'DEMO_SIMULATION';
  isSos: boolean;
  isSimulated: boolean;
  reporterSessionId?: string;
  internalNotes: string[];
  assignedResourceIds: string[];
  createdAt: string;
  updatedAt: string;
  timeline: IncidentActivity[];
}

export type ResourceType =
  | 'ambulance'
  | 'fire_truck'
  | 'rescue_team'
  | 'medical_team'
  | 'disaster_personnel'
  | 'boat_unit'
  | 'mobile_command';

export type ResourceAvailability =
  | 'AVAILABLE'
  | 'ASSIGNED'
  | 'EN_ROUTE'
  | 'ON_SCENE'
  | 'MAINTENANCE'
  | 'UNAVAILABLE';

export interface EmergencyResource {
  id: string;
  resourceType: ResourceType;
  name: string;
  baseLocation: string;
  currentLocation: string;
  latitude: number;
  longitude: number;
  availability: ResourceAvailability;
  assignedIncidentId?: string;
  lastLocationUpdate: string;
  isSimulated: boolean;
}

export type RescueStatus =
  | 'Available'
  | 'Assigned'
  | 'Preparing'
  | 'Dispatched'
  | 'En route'
  | 'On scene'
  | 'Operation completed'
  | 'Returning'
  | 'Unavailable';

export interface RescueTeam {
  id: string;
  resourceId: string;
  name: string;
  teamType: ResourceType;
  status: RescueStatus;
  assignedIncidentId?: string;
  currentLatitude: number;
  currentLongitude: number;
  currentLocationLabel: string;
  etaMinutes?: number;
  locationSource: 'AUTHORIZED_GPS' | 'SIMULATED_DEMO' | 'MANUAL_CHECKIN';
  lastUpdated: string;
  locationHistory: { lat: number; lng: number; timestamp: string }[];
}

export interface Shelter {
  id: string;
  name: string;
  shelterType: 'emergency_shelter' | 'relief_centre' | 'medical_centre' | 'cooling_centre' | 'public_safety_hub';
  address: string;
  latitude: number;
  longitude: number;
  capacity: number;
  occupancy: number;
  facilities: string[];
  accessibilityInfo: string;
  contactDetails: string;
  verificationStatus: 'VERIFIED_OFFICIAL' | 'DEMO_SAMPLE' | 'UNVERIFIED';
  operationalStatus: 'OPEN' | 'NEAR_CAPACITY' | 'FULL' | 'CLOSED' | 'STANDBY';
  lastVerifiedAt: string;
}

export interface HazardZone {
  id: string;
  hazardType: HazardId;
  geographicArea: string;
  centerLat: number;
  centerLng: number;
  radiusMeters: number;
  riskLevel: RiskLevel;
  confidence: ConfidenceLevel;
  sourceType: DataProvenance;
  verificationStatus: 'MODEL_PREDICTED' | 'RESPONDER_CONFIRMED' | 'OFFICIALLY_RESTRICTED' | 'DISMISSED';
  isRoadBlocked: boolean;
  validFrom: string;
  validUntil?: string;
  explanation: string;
}

export interface ContributingFactor {
  factor: string;
  weight: number;
  detail: string;
}

export interface PredictionRecord {
  id: string;
  zoneId: string;
  hazardType: HazardId;
  geographicArea: string;
  riskLevel: RiskLevel;
  probability: number | null;
  estimatedImpactStart?: string;
  estimatedImpactEnd?: string;
  impactWindowLabel: string;
  confidence: ConfidenceLevel;
  modelVersion: string;
  dataProvenance: DataProvenance;
  contributingFactors: ContributingFactor[];
  limitations: string;
  inputDataTimestamp: string;
  generatedAt: string;
}

export interface CascadeRelationship {
  id: string;
  primaryHazard: HazardId | 'road_disruption' | 'power_disruption' | 'access_challenges' | 'structural_damage';
  secondaryHazard: HazardId | 'road_disruption' | 'power_disruption' | 'access_challenges' | 'structural_damage';
  relationshipType: 'PHYSICAL_TRIGGER' | 'INFRASTRUCTURE_DEPENDENCY' | 'ACCESS_DISRUPTION' | 'COMPOUNDING_STRESS';
  supportingConditions: string;
  explanation: string;
  baseLikelihood: 'LOW' | 'MODERATE' | 'HIGH';
}

export interface CascadeNode {
  id: string;
  label: string;
  hazardKey: string;
  status: 'ACTIVE' | 'PROJECTED' | 'POTENTIAL';
  riskLevel: RiskLevel;
  geographicRelevance: string;
  confidence: ConfidenceLevel;
  impactWindow: string;
  depth: number;
}

export interface CascadeEdge {
  id: string;
  source: string;
  target: string;
  relationshipType: CascadeRelationship['relationshipType'];
  explanation: string;
  likelihood: 'LOW' | 'MODERATE' | 'HIGH';
}

export interface VulnerabilityAssessment {
  id: string;
  locationName: string;
  facilityType: 'school' | 'hospital' | 'nursing_home' | 'childcare' | 'dense_residential' | 'transport_hub' | 'critical_infrastructure';
  geographicArea: string;
  latitude: number;
  longitude: number;
  hazardType: HazardId;
  hazardRisk: RiskLevel;
  exposureLevel: 'LOW' | 'MODERATE' | 'HIGH';
  infrastructureImportance: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  accessibilityScore: 'LOW' | 'MODERATE' | 'HIGH';
  priority: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  compositeScore: number;
  explanation: string;
  assessedAt: string;
  isSimulated: boolean;
}

export interface DataSourceRecord {
  id: string;
  sourceName: string;
  provider: string;
  sourceType: DataProvenance;
  accessMethod: string;
  licenseInfo: string;
  lastSuccessfulUpdate: string | null;
  status: 'ONLINE' | 'DEGRADED' | 'OFFLINE' | 'DEMO_FALLBACK';
  spatialResolution: string;
  temporalResolution: string;
  notes: string;
}

export interface PublicAlert {
  id: string;
  alertType: HazardId;
  title: Record<LanguageCode, string>;
  description: Record<LanguageCode, string>;
  geographicArea: string;
  severity: 'INFO' | 'ADVISORY' | 'WATCH' | 'WARNING' | 'EMERGENCY';
  source: string;
  provenance: DataProvenance;
  createdAt: string;
  expiresAt?: string;
}
