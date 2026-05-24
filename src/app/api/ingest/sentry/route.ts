import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// Initialize Supabase admin client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(req: Request) {
  try {
    const url = new URL(req.url);
    const projectId = url.searchParams.get("projectId");
    const apiKey = url.searchParams.get("apiKey");

    if (!projectId || !apiKey) {
      return NextResponse.json({ error: "Missing projectId or apiKey query parameters." }, { status: 401 });
    }

    // Verify Project API Key
    const { data: project, error: authError } = await supabase
      .from("projects")
      .select("id")
      .eq("id", projectId)
      .eq("api_key", apiKey)
      .single();

    if (authError || !project) {
      return NextResponse.json({ error: "Invalid API credentials." }, { status: 403 });
    }

    const payload = await req.json();

    // Normalizing Sentry webhook payload
    const logId = `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const message = payload.message || payload.event?.title || "Unknown Sentry Error";
    const service = payload.project_name || "sentry_error";
    const statusCode = payload.level === "error" || payload.level === "fatal" ? 500 : 400; 
    const path = payload.culprit || "webhook/sentry-issue";
    
    const { error: insertError } = await supabase
      .from("telemetry_logs")
      .insert({
        id: logId,
        project_id: projectId,
        method: "SENTRY",
        path: path,
        status_code: statusCode,
        response_time: 0,
        service: service,
        message: message,
      });

    if (insertError) {
      console.error("Supabase insert error:", insertError);
      throw new Error("Failed to insert into database");
    }

    return NextResponse.json({ success: true, message: "Sentry log ingested", logId }, { status: 201 });
  } catch (error: any) {
    console.error("Sentry Ingestion Error:", error);
    return NextResponse.json({ error: "Failed to process Sentry webhook payload." }, { status: 500 });
  }
}
