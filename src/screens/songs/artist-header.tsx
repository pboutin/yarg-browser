"use client";

import SongCount from "@/components/song-count";
import type { SearchQuery } from "@/repositories/songs";
import { useEffect, useState } from "react";
import { countForArtist } from "./actions";
import DownloadSearchButton from "@/components/download-search-button";

interface Props {
  artist: string;
  deletedArtists: string[];
  searchQuery: SearchQuery;
  className?: string;
}

const ArtistHeader = ({
  artist,
  deletedArtists,
  searchQuery,
  className,
}: Props) => {
  const [songCount, setSongCount] = useState<number | null>(null);

  useEffect(() => {
    countForArtist(artist, searchQuery).then((count) => setSongCount(count));
  }, [artist, searchQuery, deletedArtists]);

  return (
    <div
      className={`flex items-center gap-2 pl-16 py-2 pr-4 bg-gradient-to-b from-layout-dark to-transparent ${className}`}
    >
      <DownloadSearchButton search={artist}>
        <div className="text-white/80 text-xl font-bold min-w-0 truncate">
          {artist}
        </div>
      </DownloadSearchButton>
      {songCount ? <SongCount count={songCount} /> : null}
    </div>
  );
};

export default ArtistHeader;
