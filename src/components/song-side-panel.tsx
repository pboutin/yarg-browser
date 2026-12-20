"use client";

import CharterIcon from "@/components/charter-icon";
import formatDuration from "@/utilities/format-duration";
import { useState } from "react";
import { Song } from "@/types";
import Instruments from "@/components/instruments";
import { getSongAlbumImageUrl } from "@/utilities/songs";
import DeleteSongButton from "@/components/delete-song-button";
import { Download, Sparkles } from "lucide-react";
import SongDirectoryButton from "@/components/song-directory-button";
import DownloadSearchButton from "@/components/download-search-button";

interface Props {
  song: Song;
  onDeleted?: (song: Song) => void;
}

const SongSidePanel = ({ song, onDeleted }: Props) => {
  const [hasImageError, setHasImageError] = useState<boolean>(false);

  return (
    <div className="flex-1 max-w-(--sidebar-width) min-h-0 overflow-y-auto">
      <div className="bg-background flex flex-col gap-4">
        <div className="relative">
          {!hasImageError ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={song.id}
              src={getSongAlbumImageUrl(song.id)}
              alt={song.album ?? "album artwork"}
              className="w-full"
              onError={() => setHasImageError(true)}
            />
          ) : null}

          {song.albumImageOptimized ? (
            <div className="p-2 bg-primary rounded-full absolute top-3 right-3">
              <Sparkles className="w-5 h-5" />
            </div>
          ) : null}

          <div className="flex flex-col gap-1 px-4 pt-12 absolute bottom-0 left-0 right-0 bg-linear-to-b from-background/0 via-background/55 via-35% to-background">
            <DownloadSearchButton search={song.name}>
              <div className="text-white text-3xl font-bold">{song.name}</div>
            </DownloadSearchButton>
            <DownloadSearchButton search={song.artist}>
              <div className="text-primary text-xl font-semibold">
                {song.artist}
              </div>
            </DownloadSearchButton>
            {!!song.album && (
              <DownloadSearchButton search={song.album}>
                <div className="text-secondary text-lg font-semibold">
                  {song.album}
                </div>
              </DownloadSearchButton>
            )}
          </div>
        </div>

        <div className="px-4 text-md text-white font-bold uppercase flex flex-col gap-2">
          <div className="flex justify-between">
            <div className="text-gray-400 font-semibold text-sm">CHARTER</div>
            {!!song.charter && (
              <DownloadSearchButton search={song.charter} searchIcon="left">
                <div className="flex items-center gap-2">
                  <CharterIcon charterId={song.charterId} size={24} />{" "}
                  {song.charter}
                </div>
              </DownloadSearchButton>
            )}
          </div>
          <div className="flex justify-between">
            <div className="text-gray-400 font-semibold text-sm">GENRE</div>
            <div>{song.genre}</div>
          </div>
          <div className="flex justify-between">
            <div className="text-gray-400 font-semibold text-sm">YEAR</div>
            <div>{song.year}</div>
          </div>
          <div className="flex justify-between">
            <div className="text-gray-400 font-semibold text-sm">LENGTH</div>
            <div>{formatDuration(song.length)}</div>
          </div>
          <div>
            <div className="text-gray-400 font-semibold text-sm mb-2">
              CHARTED FOR
            </div>
            <Instruments instruments={song.instruments} />
          </div>
          <div className="mt-4 flex items-center gap-2">
            {onDeleted ? (
              <DeleteSongButton song={song} onDeleted={onDeleted} />
            ) : null}

            <SongDirectoryButton song={song} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SongSidePanel;
