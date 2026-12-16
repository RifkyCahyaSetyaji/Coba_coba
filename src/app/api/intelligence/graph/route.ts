import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import { queryKnowledgeGraph } from "@/lib/intelligence";

export async function GET(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  const type = searchParams.get("type") || "";
  return NextResponse.json(queryKnowledgeGraph(q, type));
}
