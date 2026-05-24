-- =============================================================================
-- PulsePilot AI — PostgreSQL Schema Migration (CLEAN RESET)
-- Run this entire script in your Supabase SQL Editor:
--   https://supabase.com/dashboard → Your Project → SQL Editor → New Query
-- =============================================================================

-- ⚠️ Drop old tables (they have UUID columns but app generates TEXT ids)
-- Order matters due to foreign key constraints
DROP TABLE IF EXISTS telemetry_logs CASCADE;
DROP TABLE IF EXISTS incidents      CASCADE;
DROP TABLE IF EXISTS org_members    CASCADE;
DROP TABLE IF EXISTS projects       CASCADE;
DROP TABLE IF EXISTS organizations  CASCADE;

-- 1. Organizations Table
CREATE TABLE organizations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Projects Table (API keys for SDK ingestion)
CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  api_key VARCHAR(100) UNIQUE NOT NULL,
  org_id TEXT REFERENCES organizations(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Org Members Table
CREATE TABLE org_members (
  id TEXT PRIMARY KEY,
  org_id TEXT REFERENCES organizations(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role VARCHAR(50) DEFAULT 'Developer',
  status VARCHAR(20) DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Incidents Table
CREATE TABLE incidents (
  id TEXT PRIMARY KEY,
  root_cause TEXT NOT NULL,
  severity VARCHAR(50) NOT NULL,
  affected_services TEXT NOT NULL,
  suggested_fix TEXT NOT NULL,
  confidence INT NOT NULL,
  status VARCHAR(50) DEFAULT 'active',
  project_id TEXT REFERENCES projects(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Telemetry Logs Table (core ingestion target)
CREATE TABLE telemetry_logs (
  id TEXT PRIMARY KEY,
  timestamp TIMESTAMPTZ DEFAULT now(),
  method VARCHAR(10) NOT NULL,
  path TEXT NOT NULL,
  status_code INT NOT NULL,
  response_time INT NOT NULL,
  service VARCHAR(100) NOT NULL,
  message TEXT,
  incident_id TEXT REFERENCES incidents(id) ON DELETE SET NULL,
  project_id TEXT REFERENCES projects(id) ON DELETE CASCADE
);

-- 6. Performance Indexes
CREATE INDEX idx_logs_timestamp    ON telemetry_logs (timestamp DESC);
CREATE INDEX idx_logs_service_time ON telemetry_logs (service, timestamp DESC);
CREATE INDEX idx_logs_status_time  ON telemetry_logs (status_code, timestamp DESC);
CREATE INDEX idx_logs_project_id   ON telemetry_logs (project_id);

-- =============================================================================
-- 7. Row Level Security — Enable & open access for anon key
-- =============================================================================

ALTER TABLE organizations  ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects        ENABLE ROW LEVEL SECURITY;
ALTER TABLE org_members     ENABLE ROW LEVEL SECURITY;
ALTER TABLE incidents       ENABLE ROW LEVEL SECURITY;
ALTER TABLE telemetry_logs  ENABLE ROW LEVEL SECURITY;

CREATE POLICY "allow_all_organizations"  ON organizations  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_projects"        ON projects        FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_org_members"     ON org_members     FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_incidents"       ON incidents       FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_telemetry_logs"  ON telemetry_logs  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- =============================================================================
-- 8. Explicit GRANT statements
-- =============================================================================

GRANT ALL ON organizations  TO anon, authenticated;
GRANT ALL ON projects        TO anon, authenticated;
GRANT ALL ON org_members     TO anon, authenticated;
GRANT ALL ON incidents       TO anon, authenticated;
GRANT ALL ON telemetry_logs  TO anon, authenticated;

-- ✅ Done! All 5 tables now use TEXT primary keys matching app-generated IDs.
