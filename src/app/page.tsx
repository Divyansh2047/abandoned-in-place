import { db } from "@/lib/db";
import { toArtifactDTO, toArtifactDetailDTO } from "@/lib/artifact-mapper";
import type {
  TimelineItem,
  QuizDTO,
  RelicNoteDTO,
  StatsDTO,
} from "@/lib/types";
import { ArchiveShell, type OrbitObject } from "@/components/site/archive-shell";
import { SiteNav } from "@/components/site/nav";

export const dynamic = "force-dynamic";

async function loadData() {
  const [artifactRows, quizRows, noteRows] = await Promise.all([
    db.artifact.findMany({ orderBy: { order: "asc" } }),
    db.quizQuestion.findMany({ orderBy: { order: "asc" } }),
    db.relicNote.findMany({ orderBy: { createdAt: "desc" }, take: 48 }),
  ]);

  const artifacts = artifactRows.map(toArtifactDTO);
  const detailForFeatured = artifactRows
    .filter((a) => a.featured)
    .slice(0, 1)
    .map(toArtifactDetailDTO);

  const timeline: TimelineItem[] = artifactRows
    .slice()
    .sort((a, b) => a.year - b.year)
    .map((a) => ({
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

  const orbitObjects: OrbitObject[] = artifactRows
    .filter((a) => a.orbit)
    .map((a) => {
      const o = JSON.parse(a.orbit) as {
        r: number; tilt: number; speed: number; color: string; dead?: boolean; label: string;
      };
      return {
        slug: a.slug,
        name: o.label,
        year: a.year,
        status: a.statusLabel,
        note: a.summary,
        r: o.r,
        tilt: o.tilt,
        speed: o.speed,
        color: o.color,
        dead: o.dead,
        label: o.label,
      };
    });

  const quiz: QuizDTO[] = quizRows.map((q) => ({
    id: q.id,
    prompt: q.prompt,
    options: JSON.parse(q.options),
    answerIndex: q.answerIndex,
    explanation: q.explanation,
    artifactSlug: q.artifactSlug,
  }));

  const notes: RelicNoteDTO[] = noteRows.map((n) => ({
    id: n.id,
    name: n.name,
    message: n.message,
    createdAt: n.createdAt.toISOString(),
  }));

  const years = artifactRows.map((a) => a.year);
  const categoryCounts = new Map<string, number>();
  for (const a of artifactRows) {
    categoryCounts.set(a.category, (categoryCounts.get(a.category) ?? 0) + 1);
  }

  const stats: StatsDTO = {
    artifactCount: artifacts.length,
    categoryCounts: [...categoryCounts.entries()].map(([category, count]) => ({ category, count })),
    eraSpan: { from: Math.min(...years), to: Math.max(...years) },
    quizCount: quiz.length,
    noteCount: notes.length,
    bigFacts: [
      { label: "Years of discards documented", value: "67", suffix: "yrs" },
      { label: "Human-made objects tracked in orbit (>10 cm)", value: "36,860", suffix: "+" },
      { label: "Debris fragments 1–10 cm (est.)", value: "1,200,000", suffix: "+" },
      { label: "Trash bags left on the Moon by Apollo crews", value: "~96" },
      { label: "Tons of human hardware on the lunar surface", value: "~200", suffix: "t" },
      { label: "Spacecraft preserved in museums", value: "4" },
    ],
  };

  return {
    artifacts,
    featuredDetail: detailForFeatured[0] ?? null,
    timeline,
    orbitObjects,
    quiz,
    notes,
    stats,
  };
}

export default async function Page() {
  const { artifacts, timeline, orbitObjects, quiz, notes, stats } = await loadData();

  return (
    <>
      <SiteNav />
      <ArchiveShell
        artifacts={artifacts}
        timeline={timeline}
        orbitObjects={orbitObjects}
        quiz={quiz}
        notes={notes}
        stats={stats}
      />
    </>
  );
}
