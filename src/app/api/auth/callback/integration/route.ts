import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const provider = url.searchParams.get("provider");
  const projectId = url.searchParams.get("projectId") || "global";
  const code = url.searchParams.get("code");

  if (!provider) {
    return NextResponse.json({ error: "Missing provider parameter" }, { status: 400 });
  }

  // Simulate an OAuth token exchange latency
  await new Promise((resolve) => setTimeout(resolve, 800));

  let htmlResponse = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>Integration Authorized</title>
      <script>
        // Store the integration token in localStorage so the client app can pick it up
        localStorage.setItem("pp_${provider}_oauth_${projectId}", "true");
        localStorage.setItem("pp_${provider}_token_${projectId}", "${provider}-mock-oauth-token-${Date.now()}");
        
        // Wait briefly then redirect back to the app settings
        setTimeout(() => {
          window.location.href = "/settings";
        }, 1500);
      </script>
      <style>
        body { font-family: monospace; background: #09090b; color: #fff; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }
        .card { background: #18181b; padding: 2rem; border-radius: 8px; border: 1px solid #27272a; text-align: center; }
        .success { color: #10b981; font-weight: bold; margin-bottom: 1rem; }
        .loader { width: 24px; height: 24px; border: 2px solid #52525b; border-bottom-color: #a78bfa; border-radius: 50%; display: inline-block; box-sizing: border-box; animation: rotation 1s linear infinite; margin-top: 1rem;}
        @keyframes rotation { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="success">✓ ${provider.toUpperCase()} Authorized Successfully</div>
        <p>Your workspace is now connected.</p>
        <div style="color: #a1a1aa; font-size: 0.875rem; margin-top: 1rem;">Redirecting you back to PulsePilot...</div>
        <span class="loader"></span>
      </div>
    </body>
    </html>
  `;

  return new NextResponse(htmlResponse, {
    status: 200,
    headers: {
      "Content-Type": "text/html",
    },
  });
}
