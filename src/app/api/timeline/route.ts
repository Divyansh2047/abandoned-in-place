import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import type { TimelineItem } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const artifacts = await db.artifact.findMany({
      orderBy: { year: "asc" },
    });

    const timeline: TimelineItem[] = artifacts.map((a) => ({
      slug: a.slug,
      year: a.year,
      yearRange: a.yearRange,
      name: a.name,
      category: a.category,
      statusLabel: a.statusLabel,
      summary: a.summary,
      imageId: JSON.parse(a.imageIds)[0] as string,
      catalogNo: a.catalogNo,
    }));

    return NextResponse.json({ timeline });
  } catch (e) {
    console.error("GET /api/timeline error:", e);
    return NextResponse.json({ error: "Failed to load timeline" }, { status: 500 });
  }
}
