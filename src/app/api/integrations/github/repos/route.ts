import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization");
    
    if (!authHeader) {
      return NextResponse.json({ error: "No authorization header found" }, { status: 401 });
    }

    const response = await fetch("https://api.github.com/user/repos?sort=updated&per_page=100", {
      headers: {
        Authorization: authHeader,
        Accept: "application/vnd.github.v3+json",
      },
    });

    if (!response.ok) {
      const errText = await response.text();
      return NextResponse.json({ error: `GitHub API error: ${response.status} ${errText}` }, { status: response.status });
    }

    const repos = await response.json();
    
    // Map to a simpler format for our frontend dropdown
    const formattedRepos = repos.map((r: any) => ({
      id: r.id.toString(),
      name: r.full_name,
      desc: r.description || (r.private ? "Private repository" : "Public repository"),
      isPrivate: r.private,
      url: r.html_url,
    }));

    return NextResponse.json({ repos: formattedRepos });
  } catch (err: any) {
    console.error("Failed to fetch GitHub repos:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
