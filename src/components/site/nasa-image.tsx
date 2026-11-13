"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { nasaImageUrl } from "@/lib/types";

type Size = "thumb" | "small" | "medium" | "large";

const SIZE_LADDER: Size[] = ["large", "medium", "small", "thumb"];

/**
 * NASA images don't guarantee every size exists for every asset
 * (e.g. PIA14113 only ships orig+thumb). Walk down the size ladder
 * from the requested size until something loads; thumb always exists.
 */
function buildFallbackChain(requested: Size): Size[] {
  const start = SIZE_LADDER.indexOf(requested);
  return SIZE_LADDER.slice(start === -1 ? 1 : start);
}

/** Hook version for custom <Image> usages — resets when resetKey changes. */
export function useImageFallback(requested: Size, resetKey: string) {
  const chain = buildFallbackChain(requested);
  const [stage, setStage] = useState(0);
  const [prevKey, setPrevKey] = useState(resetKey);

  // Adjust state during render (React-recommended) so the src is correct
  // on the very first render after the key changes.
  if (prevKey !== resetKey) {
    setPrevKey(resetKey);
    setStage(0);
  }

  return {
    stage: chain[Math.min(stage, chain.length - 1)],
    onError: () => setStage((s) => Math.min(s + 1, chain.length - 1)),
  };
}

export function NasaImage({
  nasaId,
  alt,
  size = "medium",
  className = "",
  sizes,
  priority = false,
}: {
  nasaId: string;
  alt: string;
  size?: Size;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const chain = buildFallbackChain(size);
  const [stage, setStage] = useState(0);

  if (stage >= chain.length) {
    return (
      <div
        className={`flex items-center justify-center bg-secondary text-muted-foreground ${className}`}
        role="img"
        aria-label={`Image unavailable: ${alt}`}
      >
        <span className="font-label text-[10px] uppercase">Image offline</span>
      </div>
    );
  }

  return (
    <Image
      src={nasaImageUrl(nasaId, chain[stage])}
      alt={alt}
      fill
      sizes={sizes ?? "(max-width: 768px) 100vw, 33vw"}
      className={className}
      onError={() => setStage((s) => s + 1)}
      priority={priority}
    />
  );
}
