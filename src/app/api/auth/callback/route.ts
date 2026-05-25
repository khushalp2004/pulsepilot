import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const provider = searchParams.get("provider");
  const code = searchParams.get("code");

  if (!provider || !code) {
    return NextResponse.json({ error: "Missing provider or code parameter." }, { status: 400 });
  }

  try {
    if (provider === "github") {
      const clientId = process.env.GITHUB_CLIENT_ID;
      const clientSecret = process.env.GITHUB_CLIENT_SECRET;
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const redirectUri = process.env.GITHUB_REDIRECT_URI || `${appUrl}/auth/github/callback`;

      if (!clientId || !clientSecret) {
        return NextResponse.json({ error: "GitHub OAuth credentials are not configured on the server." }, { status: 500 });
      }

      // 1. Exchange authorization code for access token
      const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          client_id: clientId,
          client_secret: clientSecret,
          code,
          redirect_uri: redirectUri,
        }),
      });

      const tokenData = await tokenResponse.json();

      if (tokenData.error) {
        return NextResponse.json({ error: tokenData.error_description || tokenData.error }, { status: 400 });
      }

      const accessToken = tokenData.access_token;
      if (!accessToken) {
        return NextResponse.json({ error: "Failed to obtain GitHub access token." }, { status: 400 });
      }

      // 2. Fetch GitHub user profile
      const userResponse = await fetch("https://api.github.com/user", {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "User-Agent": "PulsePilot-App",
        },
      });

      const userData = await userResponse.json();
      if (!userResponse.ok) {
        return NextResponse.json({ error: userData.message || "Failed to fetch GitHub profile." }, { status: 500 });
      }

      // 3. Fallback to fetch emails if public email is not set
      let email = userData.email;
      if (!email) {
        const emailsResponse = await fetch("https://api.github.com/user/emails", {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "User-Agent": "PulsePilot-App",
          },
        });
        if (emailsResponse.ok) {
          const emails = await emailsResponse.json();
          const primaryEmail = emails.find((e: any) => e.primary) || emails[0];
          if (primaryEmail) {
            email = primaryEmail.email;
          }
        }
      }

      return NextResponse.json({
        success: true,
        accessToken: accessToken,
        user: {
          id: `github-${userData.id}`,
          email: email || `${userData.login}@github.com`,
          avatar_url: userData.avatar_url,
          provider: "github",
        },
      });
    }

    if (provider === "google") {
      const clientId = process.env.GOOGLE_CLIENT_ID;
      const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${appUrl}/auth/google/callback`;

      if (!clientId || !clientSecret) {
        return NextResponse.json({ error: "Google OAuth credentials are not configured on the server." }, { status: 500 });
      }

      // 1. Exchange authorization code for access token
      const bodyParams = new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri || "",
        grant_type: "authorization_code",
      });

      const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: bodyParams.toString(),
      });

      const tokenData = await tokenResponse.json();

      if (tokenData.error) {
        return NextResponse.json({ error: tokenData.error_description || tokenData.error }, { status: 400 });
      }

      const accessToken = tokenData.access_token;
      if (!accessToken) {
        return NextResponse.json({ error: "Failed to obtain Google access token." }, { status: 400 });
      }

      // 2. Fetch Google user info
      const userResponse = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const userData = await userResponse.json();
      if (!userResponse.ok) {
        return NextResponse.json({ error: userData.error?.message || "Failed to fetch Google profile." }, { status: 500 });
      }

      return NextResponse.json({
        success: true,
        user: {
          id: `google-${userData.id}`,
          email: userData.email,
          avatar_url: userData.picture,
          provider: "google",
        },
      });
    }

    return NextResponse.json({ error: `Unsupported callback provider: ${provider}` }, { status: 400 });
  } catch (err: any) {
    console.error("Direct OAuth exchange error:", err);
    return NextResponse.json({ error: err.message || "An unexpected error occurred during direct OAuth exchange." }, { status: 500 });
  }
}
