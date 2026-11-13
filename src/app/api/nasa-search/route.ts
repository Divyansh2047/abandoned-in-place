import { NextResponse } from "next/server";
import type { NasaSearchItem } from "@/lib/types";

export const dynamic = "force-dynamic";

// In-memory cache to keep the NASA Images API happy and fast.
// In production this is where Redis/CDN would sit; local memory is enough here.
const CACHE_TTL_MS = 10 * 60 * 1000;
const cache = new Map<string, { at: number; items: NasaSearchItem[]; total: number }>();

const globalForCache = globalThis as unknown as {
  nasaSearchCache?: Map<string, { at: number; items: NasaSearchItem[]; total: number }>;
};
const store = globalForCache.nasaSearchCache ?? cache;
globalForCache.nasaSearchCache = store;

function assetUrl(nasaId: string, size: string) {
  return `https://images-assets.nasa.gov/image/${nasaId}/${nasaId}~${size}.jpg`;
}

async function fetchNasa(q: string, page: number) {
  const upstream = `https://images-api.nasa.gov/search?q=${encodeURIComponent(
    q
  )}&media_type=image&page_size=12&page=${page}`;
  const res = await fetch(upstream, {
    headers: { "User-Agent": "AbandonedInPlace/1.0 (NASA Space Apps 2026)" },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`NASA Images API returned ${res.status}`);
  const json = await res.json();
  const rawItems: {
    data?: {
      nasa_id?: string;
      title?: string;
      description?: string;
      date_created?: string;
      center?: string;
    }[];
    links?: { href?: string }[];
  }[] = json?.collection?.items ?? [];
  const total: number = json?.collection?.metadata?.total_hits ?? 0;
  const items: NasaSearchItem[] = rawItems
    .map((it) => {
      const d = it.data?.[0];
      if (!d?.nasa_id) return null;
      return {
        nasa_id: d.nasa_id,
        title: d.title ?? "Untitled",
        description: d.description ?? "",
        date_created: d.date_created ?? "",
        center: d.center ?? "",
        thumb: assetUrl(d.nasa_id, "thumb"),
        medium: assetUrl(d.nasa_id, "medium"),
      };
    })
    .filter((x): x is NasaSearchItem => x !== null);
  return { items, total };
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim();
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10) || 1);

    if (!q) {
      return NextResponse.json({ items: [], total: 0, query: "" });
    }

    const key = `${q.toLowerCase()}::${page}`;
    const cached = store.get(key);
    if (cached && Date.now() - cached.at < CACHE_TTL_MS) {
      return NextResponse.json({ items: cached.items, total: cached.total, query: q, cached: true });
    }

    let { items, total } = await fetchNasa(q, page);
    let relaxedFrom: string | null = null;

    // NASA's API AND-matches every word. If a phrase returns nothing,
    // progressively drop the rarest (longest) words until we hit results.
    let words = q.split(/\s+/);
    while (total === 0 && words.length > 1) {
      words = words.slice().sort((a, b) => b.length - a.length).slice(1).sort();
      const relaxed = words.join(" ");
      if (relaxedFrom === null) relaxedFrom = q;
      const retry = await fetchNasa(relaxed, page);
      items = retry.items;
      total = retry.total;
      if (total > 0) {
        relaxedFrom = `${q} → ${relaxed}`;
        break;
      }
    }

    store.set(key, { at: Date.now(), items, total });
    return NextResponse.json({ items, total, query: q, relaxedFrom });
  } catch (e) {
    console.error("GET /api/nasa-search error:", e);
    return NextResponse.json(
      { error: "Failed to reach NASA Images API", items: [], total: 0 },
      { status: 502 }
    );
  }
}
