import { NextRequest, NextResponse } from "next/server";
import { supabase, isSupabaseAvailable } from "@/lib/supabase";

// Individual DDL statements — executed one by one so errors are isolated
const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
  )`,

  `CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    api_key VARCHAR(100) UNIQUE NOT NULL,
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT now()
  )`,

  `CREATE TABLE IF NOT EXISTS org_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    role VARCHAR(50) DEFAULT 'Developer',
    created_at TIMESTAMPTZ DEFAULT now()
  )`,

  `CREATE TABLE IF NOT EXISTS incidents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    root_cause TEXT NOT NULL,
    severity VARCHAR(50) NOT NULL,
    affected_services TEXT NOT NULL,
    suggested_fix TEXT NOT NULL,
    confidence INT NOT NULL,
    status VARCHAR(50) DEFAULT 'active',
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT now()
  )`,

  `CREATE TABLE IF NOT EXISTS telemetry_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    timestamp TIMESTAMPTZ DEFAULT now(),
    method VARCHAR(10) NOT NULL,
    path TEXT NOT NULL,
    status_code INT NOT NULL,
    response_time INT NOT NULL,
    service VARCHAR(100) NOT NULL,
    message TEXT,
    incident_id UUID REFERENCES incidents(id) ON DELETE SET NULL,
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE
  )`,

  `CREATE INDEX IF NOT EXISTS idx_logs_timestamp ON telemetry_logs (timestamp DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_logs_service_time ON telemetry_logs (service, timestamp DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_logs_status_time ON telemetry_logs (status_code, timestamp DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_logs_project_id ON telemetry_logs (project_id)`,
];

// RLS + policy statements
const RLS_STATEMENTS = [
  `ALTER TABLE organizations  ENABLE ROW LEVEL SECURITY`,
  `ALTER TABLE projects        ENABLE ROW LEVEL SECURITY`,
  `ALTER TABLE org_members     ENABLE ROW LEVEL SECURITY`,
  `ALTER TABLE incidents       ENABLE ROW LEVEL SECURITY`,
  `ALTER TABLE telemetry_logs  ENABLE ROW LEVEL SECURITY`,
  `DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'anon_all_organizations') THEN
      CREATE POLICY anon_all_organizations ON organizations FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
    END IF;
  END $$`,
  `DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'anon_all_projects') THEN
      CREATE POLICY anon_all_projects ON projects FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
    END IF;
  END $$`,
  `DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'anon_all_org_members') THEN
      CREATE POLICY anon_all_org_members ON org_members FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
    END IF;
  END $$`,
  `DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'anon_all_incidents') THEN
      CREATE POLICY anon_all_incidents ON incidents FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
    END IF;
  END $$`,
  `DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'anon_all_telemetry_logs') THEN
      CREATE POLICY anon_all_telemetry_logs ON telemetry_logs FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
    END IF;
  END $$`,
];

export async function POST(_request: NextRequest) {
  if (!isSupabaseAvailable || !supabase) {
    return NextResponse.json(
      { success: false, error: "Supabase is not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local." },
      { status: 503 }
    );
  }

  const results: { sql: string; status: "ok" | "error"; error?: string }[] = [];

  for (const sql of [...SCHEMA_STATEMENTS, ...RLS_STATEMENTS]) {
    try {
      const { error } = await supabase.rpc("exec_sql", { sql_query: sql });
      if (error) {
        // Ignore "already exists" style errors — those are fine
        if (
          error.message?.includes("already exists") ||
          error.message?.includes("duplicate") ||
          error.code === "42P07" // duplicate_table
        ) {
          results.push({ sql: sql.slice(0, 60) + "...", status: "ok" });
        } else {
          results.push({ sql: sql.slice(0, 60) + "...", status: "error", error: error.message });
        }
      } else {
        results.push({ sql: sql.slice(0, 60) + "...", status: "ok" });
      }
    } catch (err: any) {
      results.push({ sql: sql.slice(0, 60) + "...", status: "error", error: err.message });
    }
  }

  const errorCount = results.filter((r) => r.status === "error").length;

  return NextResponse.json({
    success: errorCount === 0,
    message: errorCount === 0
      ? "All tables created successfully! Database is ready for telemetry ingestion."
      : `Schema applied with ${errorCount} non-critical issue(s). Some statements may need the Supabase SQL editor to run with elevated permissions.`,
    results,
    hint: errorCount > 0
      ? "If errors persist, copy the SQL from the Settings page and run it in your Supabase SQL Editor with the service role."
      : undefined,
  });
}

export async function GET(_request: NextRequest) {
  if (!isSupabaseAvailable || !supabase) {
    return NextResponse.json({ connected: false, tablesExist: false });
  }

  try {
    // Try to select from telemetry_logs — simplest table existence check
    const { error } = await supabase.from("telemetry_logs").select("id").limit(1);
    const tablesExist =
      !error ||
      !(
        error.message?.includes("schema cache") ||
        error.message?.includes("does not exist") ||
        error.message?.includes("Could not find") ||
        error.code === "42P01"
      );

    return NextResponse.json({
      connected: true,
      tablesExist,
      error: tablesExist ? undefined : error?.message,
    });
  } catch (err: any) {
    return NextResponse.json({ connected: false, tablesExist: false, error: err.message });
  }
}
