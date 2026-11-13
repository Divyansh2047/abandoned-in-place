"use client";

import { useCallback, useEffect, useState } from "react";
import { Hero } from "@/components/site/hero";
import { StatsBand } from "@/components/site/stats-band";
import { MissionReel } from "@/components/site/mission-reel";
import { StoryVault } from "@/components/site/story-vault";
import { Explorer } from "@/components/site/explorer";
import { Timeline } from "@/components/site/timeline";
import { OrbitTheater } from "@/components/site/orbit-theater";
import { DebrisCheck } from "@/components/site/debris-check";
import { ArchiveSearch } from "@/components/site/archive-search";
import { GraveyardShift } from "@/components/site/graveyard-shift";
import { Quiz } from "@/components/site/quiz";
import { RelicWall } from "@/components/site/relic-wall";
import { About } from "@/components/site/about";
import { SiteFooter } from "@/components/site/footer";
import { ArtifactDialog } from "@/components/site/artifact-dialog";
import { AstronautGuide } from "@/components/site/astronaut-guide";
import { SpaceCursor } from "@/components/site/space-cursor";
import { SiteSpace } from "@/components/site/site-space";
import type {
  ArtifactDTO,
  TimelineItem,
  OrbitParams,
  QuizDTO,
  RelicNoteDTO,
  StatsDTO,
} from "@/lib/types";

export type OrbitObject = OrbitParams & {
  slug: string;
  name: string;
  year: number;
  status: string;
  note: string;
};

export function ArchiveShell({
  artifacts,
  timeline,
  orbitObjects,
  quiz,
  notes,
  stats,
}: {
  artifacts: ArtifactDTO[];
  timeline: TimelineItem[];
  orbitObjects: OrbitObject[];
  quiz: QuizDTO[];
  notes: RelicNoteDTO[];
  stats: StatsDTO;
}) {
  const [selectedArtifact, setSelectedArtifact] = useState<ArtifactDTO | null>(null);

  const openArtifact = useCallback((slug: string) => {
    const a = artifacts.find((x) => x.slug === slug);
    if (a) setSelectedArtifact(a);
  }, [artifacts]);

  // "Surprise me" — the nav dice asks the shell to open a random exhibit.
  useEffect(() => {
    const onSurprise = () => {
      const a = artifacts[Math.floor(Math.random() * artifacts.length)];
      if (a) setSelectedArtifact(a);
    };
    window.addEventListener("archive:surprise", onSurprise);
    return () => window.removeEventListener("archive:surprise", onSurprise);
  }, [artifacts]);

  return (
    <div className="relative flex min-h-screen flex-col">
      {/* The museum sky: a fixed 3D layer behind every wing — visible wherever
          the page has free space, never overlapping content. */}
      <SiteSpace />
      <SpaceCursor />
      <main className="relative z-10 flex-1">
        <Hero />
        <StatsBand stats={stats} />
        <MissionReel />
        <StoryVault />
        <Explorer artifacts={artifacts} />
        <Timeline items={timeline} onOpen={openArtifact} />
        <OrbitTheater objects={orbitObjects} onOpen={openArtifact} />
        <DebrisCheck stats={stats} />
        <ArchiveSearch />
        <GraveyardShift />
        <Quiz questions={quiz} onOpenArtifact={openArtifact} />
        <RelicWall initialNotes={notes} />
        <About />
      </main>
      <SiteFooter />
      <ArtifactDialog artifact={selectedArtifact} onClose={() => setSelectedArtifact(null)} />
      <AstronautGuide />
    </div>
  );
}
