import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, aiAnalysis, stats, billingPlan, activeProject } = body;

    // Only Pro and Enterprise plans get Groq AI chatbot access
    const isPaidPlan = billingPlan === "Pro" || billingPlan === "Enterprise";
    const groqApiKey = process.env.GROQ_API_KEY;

    // Free users fallback
    if (!isPaidPlan || !groqApiKey) {
      let aiText = "";
      const lower = text.toLowerCase();
      if (lower.includes("checkout") || lower.includes("fail") || lower.includes("checkout failing")) {
        if (stats?.status === "Healthy") {
          aiText = `[Heuristics] The checkout and payment flows for project **${activeProject?.name}** are operating normally. Average latency is **${stats?.responseTime}ms** with a 0.00% error rate.`;
        } else {
          aiText = `[Heuristics] We are seeing failures in checkout. The dynamic AI model diagnosed the root cause as: **${aiAnalysis?.rootCause}**. This is impacting the **${aiAnalysis?.affectedServices}** services.`;
        }
      } else if (lower.includes("summarize") || lower.includes("incidents") || lower.includes("active")) {
        if (stats?.status === "Healthy") {
          aiText = `[Heuristics] There are currently **0 active incidents** for project **${activeProject?.name}**. Systems are completely stable.`;
        } else {
          aiText = `⚠️ **[Heuristics] Active Incident Diagnosis Report:**\n- **Root Cause**: ${aiAnalysis?.rootCause}\n- **Impact**: Error rate is currently at **${stats?.errorRate}**.\n- **Affected Services**: ${aiAnalysis?.affectedServices}.\n- **Suggested Action Plan**: ${aiAnalysis?.suggestedFix}`;
        }
      } else if (lower.includes("service") || lower.includes("caused") || lower.includes("outage")) {
        if (stats?.status === "Healthy") {
          aiText = "[Heuristics] All microservices (Gateway, Auth, Checkout, Payments, Database) are fully healthy.";
        } else {
          aiText = `[Heuristics] The services currently suffering from lock contention or timeouts are: **${aiAnalysis?.affectedServices}**.`;
        }
      } else {
        if (stats?.status === "Healthy") {
          aiText = `[Heuristics] PulsePilot is actively monitoring **${activeProject?.name}**. Everything is nominal. If you trigger traffic, the live graph will reflect it. Upgrade to Pro for full conversational AI.`;
        } else {
          aiText = `[Heuristics] Regarding the **${aiAnalysis?.rootCause}** incident: it is flagged as **${aiAnalysis?.severity}** severity, impacting **${aiAnalysis?.affectedServices}**. You should immediately: *"${aiAnalysis?.suggestedFix}"*.`;
        }
      }

      return NextResponse.json({
        success: true,
        reply: aiText,
        mode: "heuristics-fallback",
      });
    }

    // Call Groq API for Paid Users
    const prompt = `You are PulsePilot AI Copilot, a helpful DevOps and SRE assistant inside a monitoring dashboard.
Answer the user's question about their system. Be concise and professional.
System Status Context:
- Project Name: ${activeProject?.name || "Unknown"}
- Overall Status: ${stats?.status || "Unknown"}
- Error Rate: ${stats?.errorRate || "0%"}
- Latency: ${stats?.responseTime || 0}ms

AI Diagnostic Context:
- Current Root Cause: ${aiAnalysis?.rootCause || "None"}
- Severity: ${aiAnalysis?.severity || "Healthy"}
- Affected Services: ${aiAnalysis?.affectedServices || "None"}
- Suggested Fix: ${aiAnalysis?.suggestedFix || "None"}

User Query: "${text}"

Provide a markdown-formatted response. Don't mention that you are an AI, just act as the copilot giving them direct answers based on the context. If the system is healthy, reassure them. If there's an incident, refer to the diagnostic context.`;

    const models = ["llama-3.3-70b-versatile", "llama3-8b-8192", "mixtral-8x7b-32768"];
    let lastError: Error | null = null;

    for (const model of models) {
      try {
        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${groqApiKey}`
          },
          body: JSON.stringify({
            model: model,
            messages: [{ role: "user", content: prompt }]
          }),
        });

        if (response.status === 429) {
          lastError = new Error(`Rate limited on ${model}`);
          continue;
        }

        if (response.status === 404) {
          lastError = new Error(`Model ${model} not found`);
          continue;
        }

        if (!response.ok) {
          const errBody = await response.text();
          console.error(`Groq Chat ${model} returned ${response.status}:`, errBody);
          lastError = new Error(`Groq API ${model} returned status ${response.status}`);
          continue;
        }

        const resJson = await response.json();
        const rawText = resJson.choices?.[0]?.message?.content || "I'm sorry, I couldn't generate a response.";
        
        return NextResponse.json({
          success: true,
          reply: rawText.trim(),
          mode: "groq-live",
        });
      } catch (e: any) {
        lastError = e;
      }
    }

    return NextResponse.json({
      success: true,
      reply: `⚠️ **Groq API Error:** ${lastError?.message || "All models failed"}. Please check your API key quota at groq.com.`,
      mode: "groq-error",
    });
  } catch (err: any) {
    console.error("AI Chat route error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
