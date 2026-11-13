// Shared types for "Abandoned in Place"

export type ArtifactFact = { label: string; value: string };

export type ArtifactDTO = {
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
  imageIds: string[];
  facts: ArtifactFact[];
  featured: boolean;
  order: number;
};

export type ArtifactDetailDTO = ArtifactDTO & { story: string };

export type OrbitParams = {
  r: number;
  tilt: number;
  speed: number;
  color: string;
  dead?: boolean;
  label: string;
};

export type TimelineItem = {
  slug: string;
  year: number;
  yearRange: string | null;
  name: string;
  category: string;
  statusLabel: string;
  summary: string;
  imageId: string;
  catalogNo: string;
};

export type QuizDTO = {
  id: string;
  prompt: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  artifactSlug: string | null;
};

export type RelicNoteDTO = {
  id: string;
  name: string;
  message: string;
  createdAt: string;
};

export type NasaSearchItem = {
  nasa_id: string;
  title: string;
  description: string;
  date_created: string;
  center: string;
  thumb: string;
  medium: string;
};

export type StatsDTO = {
  artifactCount: number;
  categoryCounts: { category: string; count: number }[];
  eraSpan: { from: number; to: number };
  quizCount: number;
  noteCount: number;
  bigFacts: { label: string; value: string; suffix?: string }[];
};

export const CATEGORY_META: Record<
  string,
  { label: string; short: string; description: string; color: string }
> = {
  LUNAR: {
    label: "Left on the Moon",
    short: "LUNAR",
    description: "Hardware that stayed behind on the lunar surface",
    color: "#d4a373",
  },
  ORBITAL: {
    label: "Lost in Orbit",
    short: "ORBITAL",
    description: "Objects cast adrift around Earth or the Sun",
    color: "#e9c46a",
  },
  REENTRY: {
    label: "Returned to Earth",
    short: "REENTRY",
    description: "Equipment that ended as fireballs in the atmosphere",
    color: "#e76f51",
  },
  MUSEUM: {
    label: "Rescued by Museums",
    short: "MUSEUM",
    description: "Retired giants preserved behind glass",
    color: "#8ab17d",
  },
  GROUND: {
    label: "Abandoned on the Ground",
    short: "GROUND",
    description: "Pads, ruins and archives left in place",
    color: "#b08968",
  },
  INTERSTELLAR: {
    label: "Sent to the Stars",
    short: "INTERSTELLAR",
    description: "Messages that will outlive their makers",
    color: "#f2cc8f",
  },
};

export function nasaImageUrl(nasaId: string, size: "thumb" | "small" | "medium" | "large" = "medium") {
  return `https://images-assets.nasa.gov/image/${nasaId}/${nasaId}~${size}.jpg`;
}
