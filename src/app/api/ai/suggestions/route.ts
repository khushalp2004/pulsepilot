import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { scenario, aiAnalysis, stats, billingPlan } = body;

    const isPaidPlan = billingPlan === "Pro" || billingPlan === "Enterprise";
    const groqApiKey = process.env.GROQ_API_KEY;

    // Fallback heuristic suggestions if free tier or no API key
    if (!isPaidPlan || !groqApiKey) {
      let suggestions = [];
      if (stats?.status === "Healthy" || scenario === "HEALTHY") {
        suggestions = [
          "Summarize current active limits",
          "Explain what latency means",
          "How do I add team members?",
        ];
      } else if (scenario === "CHECKOUT_SPIKE") {
        suggestions = [
          "Why is checkout failing?",
          "Show me the database lock contention",
          "What is the suggested fix?",
        ];
      } else {
        suggestions = [
          "What is the root cause?",
          "Summarize active incidents",
          "Which services are affected?",
        ];
      }

      return NextResponse.json({
        success: true,
        suggestions,
        mode: "heuristics",
      });
    }

    // Dynamic suggestions via Groq
    const prompt = `You are a DevOps AI Copilot. Based on this system status, suggest exactly 3 short questions (max 6 words each) the user might want to ask you to debug the system. Format as a JSON array of strings.
    
    Status: ${stats?.status}
    Scenario: ${scenario}
    Root Cause: ${aiAnalysis?.rootCause || "None"}
    Affected: ${aiAnalysis?.affectedServices || "None"}`;

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${groqApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        temperature: 0.7,
      }),
    });

    const data = await res.json();
    let suggestions = [];
    try {
      const parsed = JSON.parse(data.choices[0].message.content);
      suggestions = parsed.suggestions || parsed.questions || parsed[Object.keys(parsed)[0]];
      if (!Array.isArray(suggestions)) throw new Error("Not an array");
      suggestions = suggestions.slice(0, 3);
    } catch (e) {
      // Fallback
      suggestions = [
        "What is the root cause?",
        "How do we fix this?",
        "Who is on-call right now?",
      ];
    }

    return NextResponse.json({
      success: true,
      suggestions,
      mode: "groq-dynamic",
    });
  } catch (error: any) {
    console.error("Suggestions API Error:", error.message);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
