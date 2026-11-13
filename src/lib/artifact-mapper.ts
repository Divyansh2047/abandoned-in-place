import type { ArtifactDTO, ArtifactDetailDTO } from "@/lib/types";

type ArtifactRow = {
  id: string;
  slug: string;
  catalogNo: string;
  name: string;
  category: string;
  statusLabel: string;
  statusTone: string;
  mission: string;
  year: number;
  yearRange: string | null;
  era: string;
  summary: string;
  whyAbandoned: string;
  whereNow: string;
  legacy: string;
  funFact: string;
  imageIds: string;
  facts: string;
  featured: boolean;
  order: number;
  story?: string;
};

export function toArtifactDTO(a: ArtifactRow): ArtifactDTO {
  return {
    id: a.id,
    slug: a.slug,
    catalogNo: a.catalogNo,
    name: a.name,
    category: a.category,
    statusLabel: a.statusLabel,
    statusTone: a.statusTone,
    mission: a.mission,
    year: a.year,
    yearRange: a.yearRange,
    era: a.era,
    summary: a.summary,
    whyAbandoned: a.whyAbandoned,
    whereNow: a.whereNow,
    legacy: a.legacy,
    funFact: a.funFact,
    imageIds: JSON.parse(a.imageIds),
    facts: JSON.parse(a.facts),
    featured: a.featured,
    order: a.order,
  };
}

export function toArtifactDetailDTO(a: ArtifactRow & { story: string }): ArtifactDetailDTO {
  return { ...toArtifactDTO(a), story: a.story };
}
