import { NextRequest, NextResponse } from "next/server";
import { supabase, isSupabaseAvailable } from "@/lib/supabase";
import { redactPII } from "@/lib/piiRedactor";

// CORS headers — allow requests from testing-pulsepilot and any ngrok tunnel
function corsHeaders(origin: string | null) {
  const allowed = ["http://localhost:4000", "http://localhost:3000"];
  const isAllowed = origin && (allowed.includes(origin) || origin.endsWith(".ngrok-free.app") || origin.endsWith(".ngrok.io"));
  return {
    "Access-Control-Allow-Origin": isAllowed ? origin! : "http://localhost:4000",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, x-api-key, Authorization",
  };
}

// Handle CORS preflight
export async function OPTIONS(request: NextRequest) {
  const origin = request.headers.get("origin");
  return new NextResponse(null, { status: 204, headers: corsHeaders(origin) });
}

// Global in-memory log buffer fallback when Supabase is offline.
// Each entry stores BOTH `project_id` and `api_key` so the GET handler
// can match by either field — fixing the project_id/apiKey mismatch.
const memoryLogs: any[] = [];


/**
 * Cross-matches a memory log against query params.
 * A log matches if its api_key OR project_id equals the given apiKey or projectId.
 */
function matchesKey(log: any, apiKey: string | null, projectId: string | null): boolean {
  if (!apiKey && !projectId) return true;
  if (apiKey && (log.api_key === apiKey || log.project_id === apiKey)) return true;
  if (projectId && (log.project_id === projectId || log.api_key === projectId)) return true;
  return false;
}

// GET /api/telemetry — Fetch logs from database or memory fallback
export async function GET(request: NextRequest) {
  const origin = request.headers.get("origin");
  const { searchParams } = new URL(request.url);
  const service = searchParams.get("service");
  const projectId = searchParams.get("project_id") || searchParams.get("projectId");
  const apiKey =
    searchParams.get("api_key") ||
    searchParams.get("apiKey") ||
    request.headers.get("x-api-key");
  const limit = parseInt(searchParams.get("limit") || "50", 10);

  // ── No Supabase at all ──────────────────────────────────────────────────────
  if (!isSupabaseAvailable || !supabase) {
    const filtered = memoryLogs
      .filter((log) => {
        if (!matchesKey(log, apiKey, projectId)) return false;
        if (service && log.service !== service) return false;
        return true;
      })
      .slice(0, limit);

    return NextResponse.json({ success: true, mode: "local-fallback", logs: filtered }, { headers: corsHeaders(origin) });
  }

  // ── Supabase available ──────────────────────────────────────────────────────
  try {
    let resolvedProjectId = projectId;

    // Resolve API key → project ID via Supabase
    if (!resolvedProjectId && apiKey) {
      const { data: projData } = await supabase
        .from("projects")
        .select("id")
        .eq("api_key", apiKey)
        .maybeSingle();
      if (projData) resolvedProjectId = projData.id;
    }

    let query = supabase
      .from("telemetry_logs")
      .select("*")
      .order("timestamp", { ascending: false })
      .limit(limit);

    if (resolvedProjectId) {
      query = query.eq("project_id", resolvedProjectId);
    } else if (service) {
      query = query.eq("service", service);
    }

    const { data, error } = await query;

    if (error) {
      // Table missing (42P01) or PostgREST schema cache miss — fall through to memory
      if (
        error.code === "42P01" ||
        error.message?.includes("relation") ||
        error.message?.includes("does not exist") ||
        error.message?.includes("schema cache") ||
        error.message?.includes("Could not find")
      ) {
        const filtered = memoryLogs
          .filter((log) => {
            if (!matchesKey(log, apiKey, projectId)) return false;
            if (service && log.service !== service) return false;
            return true;
          })
          .slice(0, limit);

        return NextResponse.json({
          success: true,
          mode: "missing-tables",
          warning:
            "Postgres table 'telemetry_logs' does not exist. Operating in local memory fallback mode.",
          logs: filtered,
        }, { headers: corsHeaders(origin) });
      }
      return NextResponse.json({ success: false, error: error.message }, { status: 500, headers: corsHeaders(origin) });
    }

    return NextResponse.json({ success: true, mode: "supabase-live", logs: data || [] }, { headers: corsHeaders(origin) });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500, headers: corsHeaders(origin) });
  }
}

// POST /api/telemetry — Ingest logs
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const logsArray = Array.isArray(body) ? body : [body];

    if (logsArray.length === 0) {
      return NextResponse.json({ success: true, message: "Empty payload received." });
    }

    for (const log of logsArray) {
      if (
        !log.method ||
        !log.path ||
        !log.statusCode ||
        log.responseTime === undefined ||
        !log.service
      ) {
        return NextResponse.json(
          {
            success: false,
            error:
              "Validation failed: method, path, statusCode, responseTime, and service are required.",
          },
          { status: 400 }
        );
      }
    }

    const { searchParams } = new URL(request.url);
    const origin = request.headers.get("origin");
    const queryApiKey = searchParams.get("apiKey") || searchParams.get("api_key");
    const headerApiKey = request.headers.get("x-api-key");

    // ── No Supabase at all ────────────────────────────────────────────────────
    if (!isSupabaseAvailable || !supabase) {
      const memoryPayload = logsArray.map((log) => {
        const logApiKey =
          log.apiKey || log.api_key || log.projectApiKey || queryApiKey || headerApiKey;
        // Use the API key itself as project_id fallback so GET can match by either
        const resolvedProjId = log.projectId || log.project_id || logApiKey || "unknown";
        return {
          id: Math.random().toString(36).substring(7),
          timestamp: log.timestamp || new Date().toISOString(),
          method: log.method,
          path: redactPII(log.path),
          status_code: log.statusCode,
          response_time: log.responseTime,
          service: log.service,
          message: redactPII(log.message || ""),
          incident_id: log.incidentId || null,
          project_id: resolvedProjId,
          api_key: logApiKey || null, // ← persisted for cross-key matching
        };
      });

      memoryLogs.unshift(...memoryPayload);
      if (memoryLogs.length > 500) memoryLogs.splice(500);

      return NextResponse.json({
        success: true,
        mode: "local-fallback",
        ingestedCount: logsArray.length,
      }, { headers: corsHeaders(origin) });
    }

    // ── Supabase available ────────────────────────────────────────────────────
    // Resolve all unique API keys → project IDs in one query
    const uniqueApiKeys = Array.from(
      new Set(
        logsArray
          .map((log) => log.apiKey || log.api_key || log.projectApiKey || queryApiKey || headerApiKey)
          .filter(Boolean)
      )
    ) as string[];

    const apiKeyToProjectIdMap: Record<string, string> = {};
    if (uniqueApiKeys.length > 0) {
      const { data: projData } = await supabase
        .from("projects")
        .select("id, api_key")
        .in("api_key", uniqueApiKeys);
      if (projData) {
        projData.forEach((p) => {
          apiKeyToProjectIdMap[p.api_key] = p.id;
        });
      }
    }

    const dbPayload = logsArray.map((log) => {
      const logApiKey =
        log.apiKey || log.api_key || log.projectApiKey || queryApiKey || headerApiKey;
      const resolvedProjId =
        log.projectId ||
        log.project_id ||
        (logApiKey ? apiKeyToProjectIdMap[logApiKey] : null);

      return {
        id: "log-" + Math.random().toString(36).substring(2, 10),
        timestamp: log.timestamp || new Date().toISOString(),
        method: log.method,
        path: redactPII(log.path),
        status_code: log.statusCode,
        response_time: log.responseTime,
        service: log.service,
        message: redactPII(log.message || ""),
        incident_id: log.incidentId || null,
        project_id: resolvedProjId || null,
      };
    });

    const { error } = await supabase.from("telemetry_logs").insert(dbPayload);

    if (error) {
      console.error("[Telemetry POST error]", error);
      // Table missing or PostgREST schema cache miss — fall through to memory with api_key field preserved
      if (
        error.code === "42P01" ||
        error.message?.includes("relation") ||
        error.message?.includes("does not exist") ||
        error.message?.includes("schema cache") ||
        error.message?.includes("Could not find")
      ) {
        const memoryPayload = logsArray.map((log) => {
          const logApiKey =
            log.apiKey || log.api_key || log.projectApiKey || queryApiKey || headerApiKey;
          const resolvedProjId =
            log.projectId ||
            log.project_id ||
            (logApiKey ? apiKeyToProjectIdMap[logApiKey] : null) ||
            logApiKey ||
            "unknown";
          return {
            id: Math.random().toString(36).substring(7),
            timestamp: log.timestamp || new Date().toISOString(),
            method: log.method,
            path: redactPII(log.path),
            status_code: log.statusCode,
            response_time: log.responseTime,
            service: log.service,
            message: redactPII(log.message || ""),
            incident_id: log.incidentId || null,
            project_id: resolvedProjId,
            api_key: logApiKey || null, // ← persisted for cross-key matching
          };
        });

        memoryLogs.unshift(...memoryPayload);
        if (memoryLogs.length > 500) memoryLogs.splice(500);

        return NextResponse.json({
          success: true,
          mode: "local-fallback-missing-tables",
          warning:
            "Postgres table 'telemetry_logs' does not exist. Operating in local memory fallback mode.",
          ingestedCount: logsArray.length,
          _debugError: error,
        }, { headers: corsHeaders(origin) });
      }
      return NextResponse.json({ success: false, error: error.message }, { status: 500, headers: corsHeaders(origin) });
    }

    return NextResponse.json({
      success: true,
      mode: "supabase-live",
      ingestedCount: logsArray.length,
    }, { headers: corsHeaders(origin) });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
