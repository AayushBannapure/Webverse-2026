-- MONSOONWATCH Relational Database Schema & Row Level Security (PostgreSQL / Supabase)
-- Covers all 14 core tables required by Part 17 with foreign keys, indexes, constraints, and RLS.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. USERS
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_uid UUID UNIQUE,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('citizen', 'responder', 'commander', 'admin')) DEFAULT 'citizen',
  preferred_language TEXT NOT NULL CHECK (preferred_language IN ('en', 'hi', 'mr')) DEFAULT 'en',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. INCIDENTS
CREATE TABLE IF NOT EXISTS incidents (
  id TEXT PRIMARY KEY, -- e.g. MW-INC-2026-0041 or MW-SOS-2026-0012
  incident_type TEXT NOT NULL,
  description TEXT NOT NULL,
  location TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL CHECK (latitude BETWEEN -90 AND 90),
  longitude DOUBLE PRECISION NOT NULL CHECK (longitude BETWEEN -180 AND 180),
  image_url TEXT,
  priority TEXT NOT NULL CHECK (priority IN ('LOW', 'MODERATE', 'IMPORTANT', 'HIGH', 'CRITICAL')) DEFAULT 'MODERATE',
  status TEXT NOT NULL CHECK (status IN ('REPORTED', 'UNDER_REVIEW', 'VERIFIED', 'DISPATCHED', 'ON_SCENE', 'RESOLVED', 'DISMISSED')) DEFAULT 'REPORTED',
  source_type TEXT NOT NULL CHECK (source_type IN ('CITIZEN_REPORT', 'CITIZEN_SOS', 'SENSOR_TRIGGER', 'DEMO_SIMULATION')) DEFAULT 'CITIZEN_REPORT',
  is_sos BOOLEAN NOT NULL DEFAULT FALSE,
  reported_by UUID REFERENCES users(id) ON DELETE SET NULL,
  reporter_session_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_incidents_status ON incidents(status);
CREATE INDEX IF NOT EXISTS idx_incidents_priority ON incidents(priority);
CREATE INDEX IF NOT EXISTS idx_incidents_coords ON incidents(latitude, longitude);

-- 3. INCIDENT ACTIVITY (Audit & Unified Timeline)
CREATE TABLE IF NOT EXISTS incident_activity (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id TEXT NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  previous_value TEXT,
  new_value TEXT,
  notes TEXT,
  is_public BOOLEAN NOT NULL DEFAULT TRUE,
  actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
  actor_label TEXT NOT NULL DEFAULT 'System',
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_incident_activity_incident ON incident_activity(incident_id, timestamp);

-- 4. RESOURCES
CREATE TABLE IF NOT EXISTS resources (
  id TEXT PRIMARY KEY,
  resource_type TEXT NOT NULL CHECK (resource_type IN ('ambulance', 'fire_truck', 'rescue_team', 'medical_team', 'disaster_personnel', 'boat_unit', 'mobile_command')),
  name TEXT NOT NULL,
  base_location TEXT NOT NULL,
  current_location TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  availability TEXT NOT NULL CHECK (availability IN ('AVAILABLE', 'ASSIGNED', 'EN_ROUTE', 'ON_SCENE', 'MAINTENANCE', 'UNAVAILABLE')) DEFAULT 'AVAILABLE',
  last_location_update TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. RESOURCE ASSIGNMENTS
CREATE TABLE IF NOT EXISTS resource_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_id TEXT NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  incident_id TEXT NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
  assignment_status TEXT NOT NULL CHECK (assignment_status IN ('ASSIGNED', 'DISPATCHED', 'EN_ROUTE', 'ON_SCENE', 'COMPLETED', 'CANCELLED')) DEFAULT 'ASSIGNED',
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_resource_assignments_incident ON resource_assignments(incident_id);

-- 6. RESCUE TEAMS
CREATE TABLE IF NOT EXISTS rescue_teams (
  id TEXT PRIMARY KEY,
  resource_id TEXT REFERENCES resources(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  team_type TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Available', 'Assigned', 'Preparing', 'Dispatched', 'En route', 'On scene', 'Operation completed', 'Returning', 'Unavailable')) DEFAULT 'Available',
  assigned_incident_id TEXT REFERENCES incidents(id) ON DELETE SET NULL,
  current_latitude DOUBLE PRECISION NOT NULL,
  current_longitude DOUBLE PRECISION NOT NULL,
  current_location_label TEXT NOT NULL,
  eta_minutes INTEGER,
  location_source TEXT NOT NULL CHECK (location_source IN ('AUTHORIZED_GPS', 'SIMULATED_DEMO', 'MANUAL_CHECKIN')) DEFAULT 'SIMULATED_DEMO',
  last_updated TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. RESCUE LOCATION HISTORY
CREATE TABLE IF NOT EXISTS rescue_location_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id TEXT NOT NULL REFERENCES rescue_teams(id) ON DELETE CASCADE,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  location_source TEXT NOT NULL CHECK (location_source IN ('AUTHORIZED_GPS', 'SIMULATED_DEMO', 'MANUAL_CHECKIN'))
);
CREATE INDEX IF NOT EXISTS idx_rescue_loc_hist_team ON rescue_location_history(team_id, timestamp DESC);

-- 8. SHELTERS
CREATE TABLE IF NOT EXISTS shelters (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  shelter_type TEXT NOT NULL CHECK (shelter_type IN ('emergency_shelter', 'relief_centre', 'medical_centre', 'cooling_centre', 'public_safety_hub')),
  address TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  capacity INTEGER NOT NULL CHECK (capacity > 0),
  occupancy INTEGER NOT NULL DEFAULT 0 CHECK (occupancy >= 0),
  facilities TEXT[] NOT NULL DEFAULT '{}',
  accessibility_info TEXT NOT NULL,
  contact_details TEXT NOT NULL,
  verification_status TEXT NOT NULL CHECK (verification_status IN ('VERIFIED_OFFICIAL', 'DEMO_SAMPLE', 'UNVERIFIED')) DEFAULT 'DEMO_SAMPLE',
  operational_status TEXT NOT NULL CHECK (operational_status IN ('OPEN', 'NEAR_CAPACITY', 'FULL', 'CLOSED', 'STANDBY')) DEFAULT 'OPEN',
  last_verified_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. HAZARD ZONES
CREATE TABLE IF NOT EXISTS hazard_zones (
  id TEXT PRIMARY KEY,
  hazard_type TEXT NOT NULL,
  geographic_area TEXT NOT NULL,
  center_lat DOUBLE PRECISION NOT NULL,
  center_lng DOUBLE PRECISION NOT NULL,
  radius_meters INTEGER NOT NULL DEFAULT 800,
  risk_level TEXT NOT NULL CHECK (risk_level IN ('LOW', 'MODERATE', 'HIGH', 'SEVERE')),
  confidence TEXT NOT NULL CHECK (confidence IN ('LOW', 'MODERATE', 'HIGH')),
  source_type TEXT NOT NULL CHECK (source_type IN ('LIVE_PUBLIC_DATA', 'HISTORICAL_PUBLIC_DATA', 'MODEL_DERIVED_OUTPUT', 'VERIFIED_OBSERVATION', 'SIMULATED_DEMONSTRATION_DATA')),
  verification_status TEXT NOT NULL CHECK (verification_status IN ('MODEL_PREDICTED', 'RESPONDER_CONFIRMED', 'OFFICIALLY_RESTRICTED', 'DISMISSED')) DEFAULT 'MODEL_PREDICTED',
  is_road_blocked BOOLEAN NOT NULL DEFAULT FALSE,
  valid_from TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  valid_until TIMESTAMPTZ,
  explanation TEXT NOT NULL
);

-- 10. PREDICTIONS
CREATE TABLE IF NOT EXISTS predictions (
  id TEXT PRIMARY KEY,
  hazard_type TEXT NOT NULL,
  geographic_area TEXT NOT NULL,
  risk_level TEXT NOT NULL CHECK (risk_level IN ('LOW', 'MODERATE', 'HIGH', 'SEVERE')),
  probability DOUBLE PRECISION CHECK (probability BETWEEN 0 AND 1),
  estimated_impact_start TIMESTAMPTZ,
  estimated_impact_end TIMESTAMPTZ,
  impact_window_label TEXT NOT NULL DEFAULT 'Impact time unavailable',
  confidence TEXT NOT NULL CHECK (confidence IN ('LOW', 'MODERATE', 'HIGH')),
  model_version TEXT NOT NULL,
  contributing_factors JSONB NOT NULL DEFAULT '[]'::jsonb,
  input_data_timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. HAZARD RELATIONSHIPS (Cascading Disaster Graph)
CREATE TABLE IF NOT EXISTS hazard_relationships (
  id TEXT PRIMARY KEY,
  primary_hazard TEXT NOT NULL,
  secondary_hazard TEXT NOT NULL,
  relationship_type TEXT NOT NULL CHECK (relationship_type IN ('PHYSICAL_TRIGGER', 'INFRASTRUCTURE_DEPENDENCY', 'ACCESS_DISRUPTION', 'COMPOUNDING_STRESS')),
  supporting_conditions TEXT NOT NULL,
  explanation TEXT NOT NULL,
  base_likelihood TEXT NOT NULL CHECK (base_likelihood IN ('LOW', 'MODERATE', 'HIGH'))
);

-- 12. VULNERABILITY ASSESSMENTS
CREATE TABLE IF NOT EXISTS vulnerability_assessments (
  id TEXT PRIMARY KEY,
  location_name TEXT NOT NULL,
  facility_type TEXT NOT NULL CHECK (facility_type IN ('school', 'hospital', 'nursing_home', 'childcare', 'dense_residential', 'transport_hub', 'critical_infrastructure')),
  geographic_area TEXT NOT NULL,
  hazard_type TEXT NOT NULL,
  hazard_risk TEXT NOT NULL CHECK (hazard_risk IN ('LOW', 'MODERATE', 'HIGH', 'SEVERE')),
  exposure_level TEXT NOT NULL CHECK (exposure_level IN ('LOW', 'MODERATE', 'HIGH')),
  infrastructure_importance TEXT NOT NULL CHECK (infrastructure_importance IN ('LOW', 'MODERATE', 'HIGH', 'CRITICAL')),
  accessibility_score TEXT NOT NULL CHECK (accessibility_score IN ('LOW', 'MODERATE', 'HIGH')),
  priority TEXT NOT NULL CHECK (priority IN ('LOW', 'MODERATE', 'HIGH', 'CRITICAL')),
  explanation TEXT NOT NULL,
  assessed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. DATA SOURCES
CREATE TABLE IF NOT EXISTS data_sources (
  id TEXT PRIMARY KEY,
  source_name TEXT NOT NULL,
  source_type TEXT NOT NULL CHECK (source_type IN ('LIVE_PUBLIC_DATA', 'HISTORICAL_PUBLIC_DATA', 'MODEL_DERIVED_OUTPUT', 'VERIFIED_OBSERVATION', 'SIMULATED_DEMONSTRATION_DATA')),
  access_method TEXT NOT NULL,
  license_info TEXT NOT NULL,
  last_successful_update TIMESTAMPTZ,
  status TEXT NOT NULL CHECK (status IN ('ONLINE', 'DEGRADED', 'OFFLINE', 'DEMO_FALLBACK')) DEFAULT 'ONLINE',
  spatial_resolution TEXT NOT NULL,
  temporal_resolution TEXT NOT NULL
);

-- 14. ALERTS
CREATE TABLE IF NOT EXISTS alerts (
  id TEXT PRIMARY KEY,
  alert_type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  geographic_area TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('INFO', 'ADVISORY', 'WATCH', 'WARNING', 'EMERGENCY')),
  source TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Citizens cannot modify responder-only data or view private operational GPS.
-- ============================================================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE incident_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE resource_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE rescue_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE rescue_location_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE shelters ENABLE ROW LEVEL SECURITY;
ALTER TABLE hazard_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE hazard_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE vulnerability_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE data_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;

-- Helper function to check responder role
CREATE OR REPLACE FUNCTION is_responder() RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM users
    WHERE auth_uid = auth.uid()
      AND role IN ('responder', 'commander', 'admin')
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Public read for citizen-facing safety tables
CREATE POLICY "Public read shelters" ON shelters FOR SELECT USING (true);
CREATE POLICY "Public read hazard_zones" ON hazard_zones FOR SELECT USING (verification_status != 'DISMISSED');
CREATE POLICY "Public read alerts" ON alerts FOR SELECT USING (true);
CREATE POLICY "Public read predictions" ON predictions FOR SELECT USING (true);
CREATE POLICY "Public read hazard_relationships" ON hazard_relationships FOR SELECT USING (true);
CREATE POLICY "Public read data_sources" ON data_sources FOR SELECT USING (true);

-- Incidents: anyone can insert (citizen report/SOS), public can read non-sensitive summary, responders can update
CREATE POLICY "Anyone can submit incident" ON incidents FOR INSERT WITH CHECK (
  (is_sos = FALSE AND priority IN ('LOW', 'MODERATE'))
  OR (is_sos = TRUE AND priority = 'IMPORTANT')
);
CREATE POLICY "Public read incidents" ON incidents FOR SELECT USING (true);
CREATE POLICY "Responders update incidents" ON incidents FOR UPDATE USING (is_responder());

-- Incident activity: public sees only is_public = true, responders see all & insert
CREATE POLICY "Read public incident activity" ON incident_activity FOR SELECT USING (is_public = TRUE OR is_responder());
CREATE POLICY "Responders insert activity" ON incident_activity FOR INSERT WITH CHECK (is_responder());

-- Responder-only operational tables (resources, assignments, rescue GPS, vulnerability)
CREATE POLICY "Responders manage resources" ON resources FOR ALL USING (is_responder());
CREATE POLICY "Responders manage assignments" ON resource_assignments FOR ALL USING (is_responder());
CREATE POLICY "Responders manage rescue_teams" ON rescue_teams FOR ALL USING (is_responder());
CREATE POLICY "Responders read rescue_location_history" ON rescue_location_history FOR SELECT USING (is_responder());
CREATE POLICY "Responders manage vulnerability" ON vulnerability_assessments FOR ALL USING (is_responder());
CREATE POLICY "Responders manage shelters" ON shelters FOR ALL USING (is_responder());
CREATE POLICY "Responders manage hazard_zones" ON hazard_zones FOR ALL USING (is_responder());
