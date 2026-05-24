import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ success: false, error: "Missing or invalid Authorization header." }, { status: 401 });
    }

    const token = authHeader.split(" ")[1];
    
    const { searchParams } = new URL(request.url);
    const cloudId = searchParams.get("cloudId");

    if (!cloudId) {
      return NextResponse.json({ success: false, error: "Missing cloudId parameter." }, { status: 400 });
    }

    // Call Jira Cloud API to get projects
    // GET /ex/jira/{cloudid}/rest/api/3/project
    const response = await fetch(`https://api.atlassian.com/ex/jira/${cloudId}/rest/api/3/project`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json({ success: false, error: `Jira API error: ${response.status} ${errorText}` }, { status: 400 });
    }

    const projectsData = await response.json();

    const projects = projectsData.map((p: any) => ({
      id: p.id,
      key: p.key,
      name: p.name,
    }));

    return NextResponse.json({ success: true, projects });
  } catch (error: any) {
    console.error("Fetch Jira projects error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
