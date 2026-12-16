import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import { getDb } from "@/lib/store";

export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = getDb();
  return NextResponse.json({
    members: db.members.length,
    researchProjects: db.researchProjects.length,
    serviceProjects: db.serviceProjects.length,
    publications: db.publications.length,
    partners: db.partners.length,
    agreementsActive: db.agreements.filter((a) => a.status === "ACTIVE").length,
    assets: db.assets.length,
    kpis: db.kpis.length,
    professionalServices: db.professionalServices.length,
    qualityCycles: db.qualityCycles.length,
    workPlans: db.workPlans.length,
    sops: db.sops.length,
    practicums: db.practicums.length,
    roadmaps: db.roadmaps.length,
    talentPrograms: db.talentPrograms.length,
    headApprovals: db.headApprovals.length,
  });
}
