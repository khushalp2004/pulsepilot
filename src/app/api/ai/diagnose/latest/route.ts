import { NextRequest, NextResponse } from "next/server";
import { supabase, isSupabaseAvailable } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("projectId");

    if (!projectId) {
      return NextResponse.json(
        { success: false, error: "Validation failed: projectId is required." },
        { status: 400 }
      );
    }

    if (!isSupabaseAvailable || !supabase) {
      return NextResponse.json({ success: true, analysis: null });
    }

    const { data, error } = await supabase
      .from("incidents")
      .select("*")
      .eq("project_id", projectId)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        // No rows found
        return NextResponse.json({ success: true, analysis: null });
      }
      console.error("Supabase fetch latest error:", JSON.stringify(error));
      return NextResponse.json({ success: true, analysis: null });
    }

    return NextResponse.json({
      success: true,
      analysis: {
        id: data.id,
        rootCause: data.root_cause,
        severity: data.severity,
        affectedServices: data.affected_services,
        suggestedFix: data.suggested_fix,
        confidence: data.confidence,
        groupings: [],
      },
    });
  } catch (err: any) {
    console.error("Latest diagnosis endpoint error:", err.message);
    return NextResponse.json({ success: true, analysis: null });
  }
}
