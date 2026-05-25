import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { code } = body;

    if (!code) {
      return NextResponse.json({ success: false, error: "Missing authorization code." }, { status: 400 });
    }

    const clientId = process.env.SLACK_CLIENT_ID;
    const clientSecret = process.env.SLACK_CLIENT_SECRET;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const redirectUri = process.env.SLACK_REDIRECT_URI || `${appUrl}/auth/slack/callback`;

    if (!clientId || !clientSecret) {
      return NextResponse.json({ success: false, error: "Slack OAuth credentials not configured." }, { status: 500 });
    }

    // Exchange code for Slack token
    const tokenResponse = await fetch("https://slack.com/api/oauth.v2.access", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        code: code,
        redirect_uri: redirectUri || "",
      }).toString(),
    });

    const tokenData = await tokenResponse.json();

    if (!tokenData.ok) {
      return NextResponse.json({ success: false, error: tokenData.error || "Slack OAuth exchange failed." }, { status: 400 });
    }

    // Success
    return NextResponse.json({
      success: true,
      accessToken: tokenData.access_token,
      teamId: tokenData.team?.id,
      teamName: tokenData.team?.name,
    });
  } catch (error: any) {
    console.error("Slack OAuth exchange error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
