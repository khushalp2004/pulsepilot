import { NextRequest, NextResponse } from "next/server";

// POST /api/integrations - Handles mock or live integration ticket/issue/alert creation for GitHub, Jira, and Slack
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      type, 
      incidentId, 
      title, 
      description,
      githubPat: bodyPat,
      githubOwner: bodyOwner,
      githubRepo: bodyRepo
    } = body;

    if (!type || !incidentId) {
      return NextResponse.json(
        { success: false, error: "Validation failed: type and incidentId are required." },
        { status: 400 }
      );
    }

    const cleanTitle = title || `Incident #${incidentId}`;
    const cleanDesc = description || `Diagnostics details for incident ${incidentId}.`;

    const randomId = Math.floor(100 + Math.random() * 900);
    let ticketId = "";
    let url = "";
    let isLive = false;

    switch (type.toLowerCase()) {
      case "github": {
        const githubPat = bodyPat || process.env.GITHUB_PAT;
        const owner = bodyOwner || process.env.GITHUB_REPO_OWNER;
        const repo = bodyRepo || process.env.GITHUB_REPO_NAME;

        if (githubPat && owner && repo) {
          // ── Real GitHub Issue Integration ──────────────────────────────────
          try {
            const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/issues`, {
              method: "POST",
              headers: {
                Authorization: `token ${githubPat}`,
                Accept: "application/vnd.github.v3+json",
                "User-Agent": "PulsePilot-App",
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                title: `⚠️ [PulsePilot] ${cleanTitle}`,
                body: `## 🛰️ PulsePilot Incident Report\n\n**Outage Incident ID**: \`${incidentId}\`\n\n### 🔍 Diagnostics details:\n${cleanDesc}\n\n---\n*Reported automatically by autonomous PulsePilot AI DevOps agent.*`,
                labels: ["bug", "incident", "pulsepilot-ai"],
              }),
            });

            if (res.ok) {
              const resData = await res.json();
              ticketId = `#${resData.number}`;
              url = resData.html_url;
              isLive = true;
            } else {
              const errText = await res.text();
              console.warn("GitHub API error, falling back to simulator:", errText);
            }
          } catch (e: any) {
            console.error("GitHub integration exception, falling back to simulator:", e.message);
          }
        }

        if (!isLive) {
          // High-fidelity Simulator Fallback
          ticketId = `GH-${randomId}`;
          url = `https://github.com/pulsepilot-workspace/telemetry-agent/issues/${randomId}`;
        }
        break;
      }

      case "slack": {
        const slackToken = body.slackToken;
        const slackChannel = body.slackChannel?.replace("#", "");

        if (slackToken && slackChannel) {
          try {
            const res = await fetch("https://slack.com/api/chat.postMessage", {
              method: "POST",
              headers: { 
                "Content-Type": "application/json",
                "Authorization": `Bearer ${slackToken}`
              },
              body: JSON.stringify({
                channel: slackChannel,
                text: `⚠️ *[PulsePilot AI Outage Notification]*\n\n*Incident:* \`${cleanTitle}\`\n*Description:* ${cleanDesc}\n\n👉 <http://localhost:3000|Click here to open PulsePilot Triage Console>`,
              }),
            });
            const data = await res.json();
            if (res.ok && data.ok) {
              ticketId = `SLACK-MSG-${randomId}`;
              url = `https://slack.com/archives/${slackChannel}/p${data.ts.replace(".", "")}`;
              isLive = true;
            } else {
              console.warn("Slack API error, falling back to simulator:", data.error);
            }
          } catch (e: any) {
            console.error("Slack chat post failed, falling back to simulator:", e.message);
          }
        }

        if (!isLive) {
          // High-fidelity Simulator Fallback
          ticketId = `SLACK-MSG-${randomId}`;
          url = `https://slack.com/archives/C07E2F89L/p${Date.now()}`;
        }
        break;
      }

      case "jira": {
        const jiraToken = body.jiraToken;
        const jiraProject = body.jiraProject; 
        const jiraCloudId = body.jiraCloudId;

        if (jiraToken && jiraProject && jiraCloudId) {
          try {
            const res = await fetch(`https://api.atlassian.com/ex/jira/${jiraCloudId}/rest/api/3/issue`, {
              method: "POST",
              headers: {
                "Authorization": `Bearer ${jiraToken}`,
                "Content-Type": "application/json",
                "Accept": "application/json"
              },
              body: JSON.stringify({
                fields: {
                  project: { key: jiraProject },
                  summary: `[PulsePilot] ${cleanTitle}`,
                  description: {
                    type: "doc",
                    version: 1,
                    content: [
                      {
                        type: "paragraph",
                        content: [{ type: "text", text: `PulsePilot Incident ID: ${incidentId}\n\n${cleanDesc}` }]
                      }
                    ]
                  },
                  issuetype: { name: "Bug" } // Often standard
                }
              })
            });

            if (res.ok) {
              const data = await res.json();
              ticketId = data.key;
              url = `https://pulsepilot.atlassian.net/browse/${data.key}`; // Note: Ideal app fetches the siteUrl, we'll approximate
              isLive = true;
            } else {
              const errText = await res.text();
              console.warn("Jira API error, falling back to simulator:", errText);
            }
          } catch (e: any) {
            console.error("Jira integration exception, falling back to simulator:", e.message);
          }
        }

        if (!isLive) {
          // High-fidelity Simulator Fallback
          ticketId = `PP-${randomId}`;
          url = `https://pulsepilot.atlassian.net/browse/PP-${randomId}`;
        }
        break;
      }

      default:
        return NextResponse.json(
          { success: false, error: `Unsupported integration type: ${type}` },
          { status: 400 }
        );
    }

    return NextResponse.json({
      success: true,
      type,
      incidentId,
      ticketId,
      url,
      mode: isLive ? "production-live" : "local-simulation",
      message: `${
        type.charAt(0).toUpperCase() + type.slice(1)
      } integration triggered successfully (${isLive ? "Live API Delivery" : "Local Simulation Mode"}).`,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
