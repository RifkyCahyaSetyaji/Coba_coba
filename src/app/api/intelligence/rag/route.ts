import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import { queryRagChatbot } from "@/lib/intelligence";

export async function POST(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await request.json()) as { question?: string; kind?: string };
  const question = (body.question || "").trim();
  const kind = (body.kind || "").trim();
  return NextResponse.json(queryRagChatbot(question, kind));
}
