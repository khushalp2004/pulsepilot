import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { code } = body;

    if (!code) {
      return NextResponse.json({ success: false, error: "Missing authorization code." }, { status: 400 });
    }

    const clientId = process.env.JIRA_CLIENT_ID;
    const clientSecret = process.env.JIRA_CLIENT_SECRET;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const redirectUri = process.env.JIRA_REDIRECT_URI || `${appUrl}/auth/jira/callback`;

    if (!clientId || !clientSecret) {
      return NextResponse.json({ success: false, error: "Jira OAuth credentials not configured." }, { status: 500 });
    }

    // 1. Exchange code for Jira access token
    const tokenResponse = await fetch("https://auth.atlassian.com/oauth/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        grant_type: "authorization_code",
        client_id: clientId,
        client_secret: clientSecret,
        code: code,
        redirect_uri: redirectUri,
      }),
    });

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok || tokenData.error) {
      return NextResponse.json({ success: false, error: tokenData.error_description || tokenData.error || "Jira OAuth exchange failed." }, { status: 400 });
    }

    const accessToken = tokenData.access_token;

    // 2. Fetch the accessible resources (cloudIds)
    const resourcesResponse = await fetch("https://api.atlassian.com/oauth/token/accessible-resources", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
      },
    });

    const resourcesData = await resourcesResponse.json();

    if (!resourcesResponse.ok || resourcesData.length === 0) {
      return NextResponse.json({ success: false, error: "Could not fetch accessible Jira resources." }, { status: 400 });
    }

    const cloudId = resourcesData[0].id; // Usually we take the first accessible resource
    const siteName = resourcesData[0].name;

    // Success
    return NextResponse.json({
      success: true,
      accessToken,
      cloudId,
      siteName,
    });
  } catch (error: any) {
    console.error("Jira OAuth exchange error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
