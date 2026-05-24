import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ success: false, error: "Missing or invalid Authorization header." }, { status: 401 });
    }

    const token = authHeader.split(" ")[1];

    const response = await fetch("https://slack.com/api/conversations.list?types=public_channel&exclude_archived=true&limit=100", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!data.ok) {
      return NextResponse.json({ success: false, error: data.error }, { status: 400 });
    }

    // Filter and format channels
    const channels = data.channels.map((ch: any) => ({
      id: ch.id,
      name: ch.name,
      isPrivate: ch.is_private,
    }));

    return NextResponse.json({ success: true, channels });
  } catch (error: any) {
    console.error("Fetch Slack channels error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
