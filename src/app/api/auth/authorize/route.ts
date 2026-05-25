import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const provider = searchParams.get("provider");

  if (!provider) {
    return NextResponse.json({ error: "Missing provider parameter." }, { status: 400 });
  }

  const state = Math.random().toString(36).substring(2, 15);

  if (provider === "github") {
    const clientId = process.env.GITHUB_CLIENT_ID;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const redirectUri = process.env.GITHUB_REDIRECT_URI || `${appUrl}/auth/github/callback`;
    const purpose = searchParams.get("purpose") || "login";
    const projectId = searchParams.get("projectId") || "global";

    if (!clientId) {
      console.warn("Direct OAuth warning: GITHUB_CLIENT_ID is not configured in .env.local.");
      return NextResponse.json({ error: "GitHub OAuth client ID is not configured." }, { status: 500 });
    }

    const authorizeUrl = new URL("https://github.com/login/oauth/authorize");
    authorizeUrl.searchParams.append("client_id", clientId);
    if (redirectUri) authorizeUrl.searchParams.append("redirect_uri", redirectUri);
    // Request repo scope if it's for integration, otherwise just user details
    authorizeUrl.searchParams.append("scope", purpose === "integration" ? "read:user user:email repo" : "read:user user:email");
    authorizeUrl.searchParams.append("state", `${state}:::${purpose}:::${projectId}`);

    return NextResponse.redirect(authorizeUrl.toString());
  } 
  
  if (provider === "google") {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${appUrl}/auth/google/callback`;

    if (!clientId) {
      console.warn("Direct OAuth warning: GOOGLE_CLIENT_ID is not configured in .env.local.");
      return NextResponse.json({ error: "Google OAuth client ID is not configured." }, { status: 500 });
    }

    const authorizeUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    authorizeUrl.searchParams.append("client_id", clientId);
    if (redirectUri) authorizeUrl.searchParams.append("redirect_uri", redirectUri);
    authorizeUrl.searchParams.append("response_type", "code");
    authorizeUrl.searchParams.append("scope", "openid email profile");
    authorizeUrl.searchParams.append("access_type", "offline");
    authorizeUrl.searchParams.append("prompt", "consent");
    authorizeUrl.searchParams.append("state", state);

    return NextResponse.redirect(authorizeUrl.toString());
  }

  if (provider === "slack") {
    const clientId = process.env.SLACK_CLIENT_ID;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const redirectUri = process.env.SLACK_REDIRECT_URI || `${appUrl}/auth/slack/callback`;
    const projectId = searchParams.get("projectId") || "global";
    
    if (!clientId) {
      return NextResponse.json({ error: "Slack Client ID is not configured." }, { status: 500 });
    }

    const authorizeUrl = new URL("https://slack.com/oauth/v2/authorize");
    authorizeUrl.searchParams.append("client_id", clientId);
    authorizeUrl.searchParams.append("scope", "channels:read,groups:read,chat:write,chat:write.public");
    if (redirectUri) authorizeUrl.searchParams.append("redirect_uri", redirectUri);
    // Pass state and projectId together
    authorizeUrl.searchParams.append("state", `${state}:::${projectId}`);

    return NextResponse.redirect(authorizeUrl.toString());
  }

  if (provider === "jira") {
    const clientId = process.env.JIRA_CLIENT_ID;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const redirectUri = process.env.JIRA_REDIRECT_URI || `${appUrl}/auth/jira/callback`;
    const projectId = searchParams.get("projectId") || "global";
    
    if (!clientId) {
      return NextResponse.json({ error: "Jira Client ID is not configured." }, { status: 500 });
    }

    const authorizeUrl = new URL("https://auth.atlassian.com/authorize");
    authorizeUrl.searchParams.append("audience", "api.atlassian.com");
    authorizeUrl.searchParams.append("client_id", clientId);
    authorizeUrl.searchParams.append("scope", "read:jira-work manage:jira-project write:jira-work");
    if (redirectUri) authorizeUrl.searchParams.append("redirect_uri", redirectUri);
    authorizeUrl.searchParams.append("state", `${state}:::${projectId}`);
    authorizeUrl.searchParams.append("response_type", "code");
    authorizeUrl.searchParams.append("prompt", "consent");

    return NextResponse.redirect(authorizeUrl.toString());
  }

  return NextResponse.json({ error: `Unsupported direct OAuth provider: ${provider}` }, { status: 400 });
}
