import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { toArtifactDetailDTO } from "@/lib/artifact-mapper";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const artifact = await db.artifact.findUnique({ where: { slug } });
    if (!artifact) {
      return NextResponse.json({ error: "Artifact not found" }, { status: 404 });
    }
    return NextResponse.json({ artifact: toArtifactDetailDTO(artifact) });
  } catch (e) {
    console.error("GET /api/artifacts/[slug] error:", e);
    return NextResponse.json({ error: "Failed to load artifact" }, { status: 500 });
  }
}
