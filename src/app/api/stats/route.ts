import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import type { StatsDTO } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [artifacts, quizCount, noteCount] = await Promise.all([
      db.artifact.findMany({ select: { category: true, year: true } }),
      db.quizQuestion.count(),
      db.relicNote.count(),
    ]);

    const byCategory = new Map<string, number>();
    for (const a of artifacts) {
      byCategory.set(a.category, (byCategory.get(a.category) ?? 0) + 1);
    }

    const years = artifacts.map((a) => a.year);
    const stats: StatsDTO = {
      artifactCount: artifacts.length,
      categoryCounts: [...byCategory.entries()].map(([category, count]) => ({ category, count })),
      eraSpan: { from: Math.min(...years), to: Math.max(...years) },
      quizCount,
      noteCount,
      bigFacts: [
        { label: "Years of discards documented", value: "67", suffix: "yrs" },
        { label: "Human-made objects tracked in orbit (>10 cm)", value: "36,860", suffix: "+" },
        { label: "Debris fragments 1–10 cm (est.)", value: "1,200,000", suffix: "+" },
        { label: "Trash bags left on the Moon by Apollo crews", value: "~96" },
        { label: "Tons of human hardware on the lunar surface", value: "~200", suffix: "t" },
        { label: "Spacecraft preserved in museums", value: "4" },
      ],
    };

    return NextResponse.json({ stats });
  } catch (e) {
    console.error("GET /api/stats error:", e);
    return NextResponse.json({ error: "Failed to load stats" }, { status: 500 });
  }
}
