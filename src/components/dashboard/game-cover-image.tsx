"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

type GameCoverImageProps = {
  alt: string;
  sources: string[];
  priority?: boolean;
};

export function GameCoverImage({
  alt,
  sources,
  priority = false,
}: GameCoverImageProps): React.JSX.Element {
  const validSources = useMemo(
    () => Array.from(new Set(sources.filter(Boolean))),
    [sources],
  );
  const [sourceIndex, setSourceIndex] = useState(0);

  if (validSources.length === 0 || sourceIndex >= validSources.length) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-slate-900/80 text-xs uppercase tracking-[0.2em] text-slate-400">
        cover unavailable
      </div>
    );
  }

  const currentSource = validSources[sourceIndex];
  const usesCommunityFallback = currentSource.includes(
    "/steamcommunity/public/images/apps/",
  );

  return (
    <Image
      src={currentSource}
      alt={alt}
      fill
      priority={priority}
      quality={95}
      sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
      className={usesCommunityFallback ? "object-contain" : "object-cover"}
      onError={() => {
        setSourceIndex((previousIndex) => previousIndex + 1);
      }}
    />
  );
}
