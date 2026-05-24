import { NextRequest, NextResponse } from "next/server";

// POST /api/alerts/send — Dispatches live email alerts using Resend REST API or simulates them locally
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { policy, metricValue, incidentDetails, toEmail = "onboarding@resend.dev" } = body;

    if (!policy) {
      return NextResponse.json(
        { success: false, error: "Validation failed: policy details are required." },
        { status: 400 }
      );
    }

    const resendApiKey = process.env.RESEND_API_KEY;

    if (!resendApiKey) {
      // Graceful local fallback simulation driver
      return NextResponse.json({
        success: true,
        mode: "local-simulation",
        message: `Alert policy '${policy.name}' simulated successfully. Set RESEND_API_KEY in .env.local to route real emails.`,
      });
    }

    // Build premium dark mode responsive HTML body for the alert email
    const htmlBody = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>PulsePilot Incident Notification</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            background-color: #09090b;
            color: #e4e4e7;
            margin: 0;
            padding: 0;
            -webkit-text-size-adjust: none;
            -ms-text-size-adjust: none;
          }
          .container {
            max-width: 600px;
            margin: 40px auto;
            background-color: #09090b;
            border: 1px solid #27272a;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 4px 30px rgba(0, 0, 0, 0.5);
          }
          .header {
            background: linear-gradient(135deg, #1e1b4b 0%, #311042 100%);
            padding: 30px 20px;
            text-align: center;
            border-bottom: 1px solid #27272a;
          }
          .logo {
            font-size: 20px;
            font-weight: 800;
            color: #a78bfa;
            letter-spacing: 0.5px;
            text-transform: uppercase;
          }
          .content {
            padding: 30px 25px;
          }
          .incident-badge {
            display: inline-block;
            background-color: rgba(244, 63, 94, 0.15);
            color: #f43f5e;
            border: 1px solid rgba(244, 63, 94, 0.3);
            border-radius: 9999px;
            padding: 4px 12px;
            font-size: 10px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 20px;
          }
          .title {
            font-size: 18px;
            font-weight: 700;
            color: #f4f4f5;
            margin-top: 0;
            margin-bottom: 10px;
          }
          .desc {
            font-size: 13px;
            line-height: 1.6;
            color: #a1a1aa;
            margin-bottom: 25px;
          }
          .metric-panel {
            background-color: #18181b;
            border: 1px solid #27272a;
            border-radius: 8px;
            padding: 15px;
            margin-bottom: 25px;
          }
          .metric-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 8px;
            font-size: 12px;
          }
          .metric-row:last-child {
            margin-bottom: 0;
          }
          .metric-label {
            color: #71717a;
            font-weight: 500;
          }
          .metric-value {
            color: #e4e4e7;
            font-family: monospace;
            font-weight: bold;
          }
          .button-container {
            text-align: center;
            margin: 30px 0 10px 0;
          }
          .btn {
            display: inline-block;
            background-color: #7c3aed;
            color: #ffffff !important;
            text-decoration: none;
            padding: 12px 24px;
            border-radius: 8px;
            font-size: 13px;
            font-weight: bold;
            box-shadow: 0 4px 12px rgba(124, 58, 237, 0.3);
          }
          .footer {
            background-color: #0c0c0e;
            padding: 20px;
            text-align: center;
            border-top: 1px solid #18181b;
            font-size: 11px;
            color: #52525b;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">🛰️ PulsePilot AI</div>
          </div>
          <div class="content">
            <div class="incident-badge">CRITICAL ALERT DISPATCH</div>
            <h1 class="title">Anomaly: ${policy.name} Triggered</h1>
            <p class="desc">
              Your automated alarm criteria <strong>IF ${policy.metric} &gt; ${policy.threshold}</strong> has been violated on production services. AI Incident analysis has completed successfully. Review details below:
            </p>

            <div class="metric-panel">
              <div class="metric-row">
                <span class="metric-label">Alarm Policy ID</span>
                <span class="metric-value">${policy.id}</span>
              </div>
              <div class="metric-row">
                <span class="metric-label">Triggering Metric</span>
                <span class="metric-value">${policy.metric.toUpperCase()}</span>
              </div>
              <div class="metric-row">
                <span class="metric-label">Captured Metric Value</span>
                <span class="metric-value" style="color: #f43f5e;">${metricValue}</span>
              </div>
              <div class="metric-row">
                <span class="metric-label">Incident Diagnosis</span>
                <span class="metric-value">${incidentDetails?.rootCause || "Spike in API gateway error payloads"}</span>
              </div>
            </div>

            <div class="button-container">
              <a href="http://localhost:3000" class="btn" target="_blank">Triage in Dashboard</a>
            </div>
          </div>
          <div class="footer">
            PulsePilot SaaS Ingress &bull; Dynamic Telemetry Monitoring Node<br>
            If you did not expect this alert, inspect configured policies inside Workspace Settings.
          </div>
        </div>
      </body>
      </html>
    `;

    // Make direct HTTP REST request to Resend API endpoint
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "PulsePilot AI Alerts <onboarding@resend.dev>",
        to: toEmail,
        subject: `⚠️ [PulsePilot Alert] ${policy.name}`,
        html: htmlBody,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { success: false, error: `Resend API failed: ${errText}` },
        { status: 502 }
      );
    }

    const resJson = await res.json();

    return NextResponse.json({
      success: true,
      mode: "resend-live",
      message: `Alert dispatched successfully to ${toEmail} using Resend!`,
      data: resJson,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
