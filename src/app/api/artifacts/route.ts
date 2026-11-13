import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { toArtifactDTO } from "@/lib/artifact-mapper";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const q = searchParams.get("q")?.trim().toLowerCase();
    const featured = searchParams.get("featured");

    const where: Record<string, unknown> = {};
    if (category && category !== "ALL") where.category = category;
    if (featured === "true") where.featured = true;

    let artifacts = await db.artifact.findMany({
      where,
      orderBy: { order: "asc" },
    });

    if (q) {
      artifacts = artifacts.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          a.mission.toLowerCase().includes(q) ||
          a.era.toLowerCase().includes(q) ||
          a.story.toLowerCase().includes(q)
      );
    }

    return NextResponse.json({ artifacts: artifacts.map(toArtifactDTO) });
  } catch (e) {
    console.error("GET /api/artifacts error:", e);
    return NextResponse.json({ error: "Failed to load artifacts" }, { status: 500 });
  }
}
