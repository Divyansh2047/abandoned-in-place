import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import type { QuizDTO } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await db.quizQuestion.findMany({ orderBy: { order: "asc" } });
    const quiz: QuizDTO[] = rows.map((r) => ({
      id: r.id,
      prompt: r.prompt,
      options: JSON.parse(r.options),
      answerIndex: r.answerIndex,
      explanation: r.explanation,
      artifactSlug: r.artifactSlug,
    }));
    return NextResponse.json({ quiz });
  } catch (e) {
    console.error("GET /api/quiz error:", e);
    return NextResponse.json({ error: "Failed to load quiz" }, { status: 500 });
  }
}
