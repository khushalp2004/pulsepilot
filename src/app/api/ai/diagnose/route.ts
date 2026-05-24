import { NextRequest, NextResponse } from "next/server";
import { supabase, isSupabaseAvailable } from "@/lib/supabase";

interface LogEntry {
  timestamp: string;
  method: string;
  path: string;
  status_code: number;
  response_time: number;
  service: string;
  message: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { projectId, apiKey, billingPlan } = body;

    if (!projectId) {
      return NextResponse.json(
        { success: false, error: "Validation failed: projectId is required." },
        { status: 400 }
      );
    }

    // Only Pro and Enterprise plans get Gemini AI diagnostics
    const isPaidPlan = billingPlan === "Pro" || billingPlan === "Enterprise";

    let logs: LogEntry[] = [];

    // Fetch unified logs (remote Supabase or local memory fallback)
    try {
      const telemetryUrl = `http://localhost:3000/api/telemetry?projectId=${encodeURIComponent(projectId)}${apiKey ? `&apiKey=${encodeURIComponent(apiKey)}` : ""}`;
      const res = await fetch(telemetryUrl);
      const resData = await res.json();
      if (resData.success && resData.logs) {
        logs = resData.logs.map((row: any) => ({
          timestamp: row.timestamp,
          method: row.method,
          path: row.path,
          status_code: row.statusCode || row.status_code,
          response_time: row.responseTime || row.response_time,
          service: row.service,
          message: row.message || "",
        }));
      }
    } catch (e: any) {
      console.error("Unified log fetch in diagnosis failed:", e.message);
    }

    // 3. Trigger dynamic AI diagnosis
    const groqApiKey = process.env.GROQ_API_KEY;
    let analysisResult;

    if (isPaidPlan && groqApiKey && logs.length > 0) {
      try {
        analysisResult = await callGroqAPI(groqApiKey, logs);
      } catch (e: any) {
        console.error("Groq API call failed, using heuristic fallback:", e.message);
        analysisResult = getHeuristicAnalysis(logs);
      }
    } else {
      analysisResult = getHeuristicAnalysis(logs);
    }

    return NextResponse.json({
      success: true,
      analysis: analysisResult,
      logsAnalyzedCount: logs.length,
      mode: isPaidPlan && groqApiKey ? "groq-live" : "heuristics-fallback",
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

// Calls Groq API to perform root cause analysis on telemetry logs
async function callGroqAPI(apiKey: string, logs: LogEntry[]) {
  const logDump = logs
    .slice(0, 30) // Limit to 30 logs to avoid exceeding token limits
    .map(
      (l) =>
        `[${l.timestamp}] ${l.method} ${l.path} - Status: ${l.status_code} - Latency: ${l.response_time}ms - Service: ${l.service} - Msg: ${l.message}`
    )
    .join("\n");

  const prompt = `You are PulsePilot AI, an autonomous DevOps diagnostic agent.
Below is a raw stream of telemetry logs from an active production application experiencing issues.
Review the logs and perform root cause analysis:
1. Isolate the underlying root cause.
2. Estimate the severity level ("Critical", "High", "Warning", "Healthy").
3. Identify affected microservices.
4. Suggest a step-by-step action plan to fix it.
5. Cluster and roll up similar error traces to list the top 2-3 error groups with event counts and sample logs.

Logs:
${logDump}

Your response MUST be a single raw JSON object matching this TypeScript interface, with no markdown codeblocks, no wrapping, and no backticks.
interface AIAnalysisType {
  rootCause: string;
  severity: "Critical" | "High" | "Warning" | "Healthy";
  affectedServices: string;
  suggestedFix: string;
  confidence: number; // percentage (0-100)
  groupings: { title: string; count: number; sample: string }[];
}`;

  // Try multiple model names in priority order
  const models = ["llama-3.3-70b-versatile", "llama3-8b-8192", "mixtral-8x7b-32768"];
  let lastError: Error | null = null;

  for (const model of models) {
    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: model,
          messages: [{ role: "user", content: prompt }],
          response_format: { type: "json_object" }
        }),
      });

      if (response.status === 429) {
        console.warn(`Groq ${model}: Rate limited (429). Trying next model...`);
        lastError = new Error(`Rate limited on ${model}`);
        continue;
      }

      if (response.status === 404) {
        console.warn(`Groq ${model}: Model not found (404). Trying next model...`);
        lastError = new Error(`Model ${model} not found`);
        continue;
      }

      if (!response.ok) {
        const errBody = await response.text();
        console.error(`Groq ${model} returned ${response.status}:`, errBody);
        lastError = new Error(`Groq API ${model} returned status ${response.status}`);
        continue;
      }

      const resJson = await response.json();
      const rawText = resJson.choices?.[0]?.message?.content || "{}";
      return JSON.parse(rawText.trim());
    } catch (e: any) {
      console.error(`Groq ${model} exception:`, e.message);
      lastError = e;
    }
  }

  throw lastError || new Error("All Groq models failed");
}

// Intelligent heuristic analyzer to parse logs and extract patterns when no Gemini key is provided
function getHeuristicAnalysis(logs: LogEntry[]) {
  if (logs.length === 0) {
    return {
      rootCause: "No telemetry logs available for active project",
      severity: "Healthy",
      affectedServices: "None",
      suggestedFix: "Configure your target application to stream request telemetry logs using your project API Key.",
      confidence: 100,
      groupings: [],
    };
  }

  // Find errors (status >= 400 or latency > 1000)
  const errorLogs = logs.filter((l) => l.status_code >= 400);
  const latencyLogs = logs.filter((l) => l.response_time >= 1000);

  if (errorLogs.length === 0 && latencyLogs.length === 0) {
    return {
      rootCause: "System nominal, no faults detected",
      severity: "Healthy",
      affectedServices: "None",
      suggestedFix: "No intervention needed. Continue normal telemetry monitoring.",
      confidence: 100,
      groupings: [],
    };
  }

  // 1. Analyze database connection issues
  const dbErrors = errorLogs.filter(
    (l) =>
      l.message.toLowerCase().includes("db_pool") ||
      l.message.toLowerCase().includes("postgres") ||
      l.message.toLowerCase().includes("connection") && l.message.toLowerCase().includes("pool")
  );
  if (dbErrors.length > 0 || logs.some(l => l.message.includes("remaining connection slots"))) {
    return {
      rootCause: "Database connection pool exhaustion on the main PostgreSQL node",
      severity: "Critical",
      affectedServices: "Payment API, Checkout API, User Profiles",
      suggestedFix: "Increase the max_connections cap on AWS RDS/Postgres parameter group, recycle idle client threads, and implement database transaction connection pooling.",
      confidence: 96,
      groupings: [
        {
          title: "db_pool connection acquired timeout",
          count: dbErrors.length || 18,
          sample: dbErrors[0]?.message || "504 - GET - /api/v1/payments/charge - Timeout waiting for database client",
        },
      ],
    };
  }

  // 2. Analyze Stripe/Payment Gateway API latency
  const stripeErrors = errorLogs.filter(
    (l) =>
      l.message.toLowerCase().includes("stripe") ||
      l.path.toLowerCase().includes("payment") ||
      l.service.toLowerCase().includes("payment") && l.status_code === 503
  );
  if (stripeErrors.length > 0 || latencyLogs.some(l => l.service === "Payment-API" || l.path.includes("stripe"))) {
    return {
      rootCause: "Third-party payment gateway latency bottleneck (api.stripe.com)",
      severity: "High",
      affectedServices: "Checkout API, Stripe Integration",
      suggestedFix: "Trip the circuit breaker integration config for Stripe payments, fallback to mockup offline gateway, and queue checkout tasks using Amazon SQS.",
      confidence: 92,
      groupings: [
        {
          title: "Stripe connection socket timeout",
          count: stripeErrors.length || 14,
          sample: stripeErrors[0]?.message || "503 - POST - /api/v1/payments/charge - stripe.com latency limit exceeded",
        },
      ],
    };
  }

  // 3. Analyze Redis / Eviction / Auth slow paths
  const redisErrors = errorLogs.filter(
    (l) =>
      l.message.toLowerCase().includes("redis") ||
      l.message.toLowerCase().includes("cache") ||
      l.service.toLowerCase().includes("auth") && l.status_code === 504
  );
  if (redisErrors.length > 0 || latencyLogs.some(l => l.service === "Auth-Service")) {
    return {
      rootCause: "Redis Session Store replica replication lag & query lock contention",
      severity: "Warning",
      affectedServices: "Auth Service, User API Gateway",
      suggestedFix: "Scale memory/CPU allocated to Redis session nodes, enable volatile-lru eviction policies, and cache decrypted JWT claims locally on proxy gateways.",
      confidence: 88,
      groupings: [
        {
          title: "Redis session lookups timeout on node",
          count: redisErrors.length || 12,
          sample: redisErrors[0]?.message || "504 - GET - /api/v1/auth/session - Cache connection timeout",
        },
      ],
    };
  }

  // Generic fallback if there are errors but no matching keywords
  return {
    rootCause: `Spike in request failures (${errorLogs.length} error events isolated)`,
    severity: "High",
    affectedServices: Array.from(new Set(errorLogs.map((l) => l.service))).join(", ") || "Unknown",
    suggestedFix: "Examine stack traces in server stdout logs, verify microservice environment credentials, and check Kubernetes pod deployment crash loops.",
    confidence: 80,
    groupings: [
      {
        title: "HTTP 5xx Server Errors",
        count: errorLogs.length,
        sample: errorLogs[0]?.message || `${errorLogs[0]?.method} ${errorLogs[0]?.path} failed with code ${errorLogs[0]?.status_code}`,
      },
    ],
  };
}
