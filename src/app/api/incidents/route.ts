import { NextRequest, NextResponse } from "next/server";
import { supabase, isSupabaseAvailable } from "@/lib/supabase";

// Global in-memory incidents buffer fallback when Supabase is offline
const memoryIncidents: any[] = [];

// GET /api/incidents
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || "active";
  const projectId = searchParams.get("project_id") || searchParams.get("projectId");
  const apiKey = searchParams.get("api_key") || searchParams.get("apiKey") || request.headers.get("x-api-key");

  if (!isSupabaseAvailable || !supabase) {
    let resolvedProjId = projectId;
    if (!resolvedProjId && apiKey) {
      resolvedProjId = apiKey.includes("checkout") ? "proj-checkout" : "proj-auth";
    }

    const filtered = memoryIncidents
      .filter((inc) => {
        if (resolvedProjId && inc.project_id !== resolvedProjId) return false;
        return inc.status === status;
      });

    return NextResponse.json({
      success: true,
      mode: "local-fallback",
      incidents: filtered,
    });
  }

  try {
    let resolvedProjectId = projectId;
    if (!resolvedProjectId && apiKey) {
      const { data: projData } = await supabase
        .from("projects")
        .select("id")
        .eq("api_key", apiKey)
        .maybeSingle();
      if (projData) {
        resolvedProjectId = projData.id;
      }
    }

    let query = supabase
      .from("incidents")
      .select("*")
      .eq("status", status);

    if (resolvedProjectId) {
      query = query.eq("project_id", resolvedProjectId);
    }

    const { data, error } = await query.order("created_at", { ascending: false });

    if (error) {
      if (error.code === "42P01" || error.message?.includes("relation") || error.message?.includes("does not exist")) {
        let resolvedProjId = projectId;
        if (!resolvedProjId && apiKey) {
          resolvedProjId = apiKey.includes("checkout") ? "proj-checkout" : "proj-auth";
        }
        if (!resolvedProjId) {
          resolvedProjId = "proj-checkout";
        }

        const filtered = memoryIncidents
          .filter((inc) => {
            if (resolvedProjId && inc.project_id !== resolvedProjId) return false;
            return inc.status === status;
          });

        return NextResponse.json({
          success: true,
          mode: "missing-tables",
          warning: "Postgres table 'incidents' does not exist. Operating in local memory fallback mode.",
          incidents: filtered,
        });
      }
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      mode: "supabase-live",
      incidents: data || [],
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

// POST /api/incidents
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { rootCause, severity, affectedServices, suggestedFix, confidence, project_id, projectId, api_key, apiKey } = body;

    if (!rootCause || !severity || !affectedServices || !suggestedFix) {
      return NextResponse.json(
        { success: false, error: "Validation failed: rootCause, severity, affectedServices, and suggestedFix are required." },
        { status: 400 }
      );
    }

    const queryApiKey = request.nextUrl.searchParams.get("apiKey") || request.nextUrl.searchParams.get("api_key");
    const headerApiKey = request.headers.get("x-api-key");
    const resolvedApiKey = apiKey || api_key || queryApiKey || headerApiKey;

    let resolvedProjectId = project_id || projectId;
    
    if (!resolvedProjectId && resolvedApiKey) {
      resolvedProjectId = resolvedApiKey.includes("checkout") ? "proj-checkout" : "proj-auth";
    }
    if (!resolvedProjectId) {
      resolvedProjectId = "proj-checkout";
    }

    if (!isSupabaseAvailable || !supabase) {
      const newInc = {
        id: Math.random().toString(36).substring(7),
        root_cause: rootCause,
        severity,
        affected_services: affectedServices,
        suggested_fix: suggestedFix,
        confidence: confidence || 90,
        status: "active",
        created_at: new Date().toISOString(),
        project_id: resolvedProjectId,
      };
      
      // Prevent duplicates in memory
      const exists = memoryIncidents.some(inc => inc.root_cause === rootCause && inc.project_id === resolvedProjectId && inc.status === "active");
      if (!exists) {
        memoryIncidents.unshift(newInc);
      }
      
      return NextResponse.json({
        success: true,
        mode: "local-fallback",
        incident: newInc,
      });
    }

    const { data, error } = await supabase
      .from("incidents")
      .insert([
        {
          root_cause: rootCause,
          severity,
          affected_services: affectedServices,
          suggested_fix: suggestedFix,
          confidence: confidence || 90,
          status: "active",
          project_id: resolvedProjectId,
        },
      ])
      .select()
      .single();

    if (error) {
      if (error.code === "42P01" || error.message?.includes("relation") || error.message?.includes("does not exist")) {
        const mockInc = {
          id: Math.random().toString(36).substring(7),
          root_cause: rootCause,
          severity,
          affected_services: affectedServices,
          suggested_fix: suggestedFix,
          confidence: confidence || 90,
          status: "active",
          created_at: new Date().toISOString(),
          project_id: resolvedProjectId,
        };
        
        // Prevent duplicates in memory
        const exists = memoryIncidents.some(inc => inc.root_cause === rootCause && inc.project_id === resolvedProjectId && inc.status === "active");
        if (!exists) {
          memoryIncidents.unshift(mockInc);
        }

        return NextResponse.json({
          success: true,
          mode: "missing-tables",
          warning: "Postgres table 'incidents' does not exist. Operating in local memory fallback mode.",
          incident: mockInc,
        });
      }
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      mode: "supabase-live",
      incident: data,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

// PUT /api/incidents
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json(
        { success: false, error: "Validation failed: id and status are required." },
        { status: 400 }
      );
    }

    if (!isSupabaseAvailable || !supabase) {
      const idx = memoryIncidents.findIndex(inc => inc.id === id);
      if (idx !== -1) {
        memoryIncidents[idx].status = status;
      }
      return NextResponse.json({
        success: true,
        mode: "local-fallback",
        message: `Incident ${id} resolved locally.`,
      });
    }

    const { data, error } = await supabase
      .from("incidents")
      .update({ status })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      if (error.code === "42P01" || error.message?.includes("relation") || error.message?.includes("does not exist")) {
        const idx = memoryIncidents.findIndex(inc => inc.id === id);
        if (idx !== -1) {
          memoryIncidents[idx].status = status;
        }
        return NextResponse.json({
          success: true,
          mode: "missing-tables",
          warning: "Postgres table 'incidents' does not exist. Operating in local memory fallback mode.",
          message: `Incident ${id} resolved locally.`,
        });
      }
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      mode: "supabase-live",
      incident: data,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
