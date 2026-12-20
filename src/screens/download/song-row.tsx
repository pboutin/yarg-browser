import { DownloadableSong, Difficulty } from "@/types";
import Image from "next/image";
import { useState } from "react";
import {
  CalendarDays,
  Check,
  Clock,
  Download,
  Music,
  TriangleAlert,
  X,
} from "lucide-react";
import { downloadSong } from "./actions";
import DownloadSearchButton from "@/components/download-search-button";

const formatLength = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const remainder = String(seconds % 60).padStart(2, "0");
  return `${minutes}:${remainder}`;
};

const formatDate = (date: Date) =>
  date.toLocaleString(undefined, { dateStyle: "short", timeStyle: "short" });

const getMatchBadge = (mismatchedComparisons: string[] | null) => {
  if (mismatchedComparisons?.length === 0) {
    return {
      label: "Already in library",
      className: "badge-success",
      Icon: Check,
    };
  }

  if (mismatchedComparisons === null) {
    return { label: "Not in library", className: "badge-error", Icon: X };
  }

  return {
    label: "Partial match in library",
    className: "badge-warning",
    Icon: TriangleAlert,
  };
};

interface Props {
  song: DownloadableSong;
}

const DownloadSongRow = ({ song }: Props) => {
  const [failedAlbumArtUrl, setFailedAlbumArtUrl] = useState<string | null>(
    null,
  );
  const albumArtUrl =
    song.albumArtUrl !== failedAlbumArtUrl ? song.albumArtUrl : null;
  const matchBadge = getMatchBadge(song.mismatchedComparisons);

  return (
    <div className="flex flex-col gap-2 px-4 py-4 border-y border-layout-dark hover:bg-layout-dark lg:grid lg:grid-cols-4 lg:items-center">
      <div className="flex min-w-0 gap-4 items-center">
        {albumArtUrl ? (
          <Image
            src={albumArtUrl}
            alt=""
            width={72}
            height={72}
            unoptimized
            onError={() => setFailedAlbumArtUrl(albumArtUrl)}
            className="size-18 shrink-0 rounded object-cover"
          />
        ) : (
          <div className="flex size-18 shrink-0 items-center justify-center rounded bg-layout-dark">
            <Music className="size-8 text-secondary" aria-hidden />
          </div>
        )}

        <div className="flex flex-col min-w-0">
          <DownloadSearchButton search={song.name}>
            <span className="text-xl text-primary truncate">{song.name}</span>
          </DownloadSearchButton>
          <DownloadSearchButton search={song.artist}>
            <span className="text-base text-white truncate">{song.artist}</span>
          </DownloadSearchButton>
          {song.album ? (
            <DownloadSearchButton search={song.album}>
              <span className="text-sm text-secondary truncate">
                {song.album}
              </span>
            </DownloadSearchButton>
          ) : null}
          {song.length ? (
            <span className="flex items-center gap-1 text-sm font-semibold text-white">
              <Clock className="size-3" aria-hidden />
              {formatLength(song.length)}
            </span>
          ) : null}
        </div>
      </div>

      {Object.keys(song.instrumentDifficulties).length > 0 ? (
        <div className="grid grid-cols-[max-content_max-content] justify-start gap-x-8 gap-y-2">
          {Object.entries(song.instrumentDifficulties).map(
            ([instrument, difficulties]) => (
              <div key={instrument} className="flex items-center gap-2">
                <Image
                  src={`/instruments/${instrument}.png`}
                  alt=""
                  width={28}
                  height={28}
                  className="shrink-0"
                />
                <div className="flex items-center gap-1">
                  {difficulties.map((difficulty) => (
                    <Image
                      key={difficulty}
                      src={`/difficulties/${difficulty}.png`}
                      alt=""
                      title={Difficulty[difficulty]}
                      width={20}
                      height={20}
                      className="shrink-0"
                    />
                  ))}
                </div>
              </div>
            ),
          )}
        </div>
      ) : (
        <div />
      )}

      <div className="flex flex-col gap-2 min-w-0">
        <div className="flex items-center gap-3">
          <div
            className={
              song.uploaderAvatarUrl ? "avatar" : "avatar avatar-placeholder"
            }
          >
            {song.uploaderAvatarUrl ? (
              <div className="w-10 rounded-full">
                <Image
                  src={song.uploaderAvatarUrl}
                  alt=""
                  width={40}
                  height={40}
                  unoptimized
                  className="rounded-full object-cover"
                />
              </div>
            ) : (
              <div className="bg-info text-info-content w-10 rounded-full">
                <span className="text-lg">
                  {song.uploader.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>
          <div className="flex flex-col min-w-0">
            <DownloadSearchButton search={song.uploaderSearch}>
              <span className="font-semibold text-white truncate">
                {song.uploader}
              </span>
            </DownloadSearchButton>
            {song.uploaderSongCount > 0 ? (
              <span className="badge badge-info badge-sm">
                {song.uploaderSongCount} songs
              </span>
            ) : null}
          </div>
        </div>
        {song.updatedAt ? (
          <span className="badge badge-ghost gap-1 text-white">
            <CalendarDays className="size-3" aria-hidden />
            {formatDate(song.updatedAt)}
          </span>
        ) : null}
      </div>

      <div className="mt-2 flex flex-col items-start gap-2 lg:mt-0 lg:items-end">
        {song.mismatchedComparisons && song.mismatchedComparisons.length > 0 ? (
          <div
            className="tooltip tooltip-left"
            data-tip={`Mismatched comparisons: ${song.mismatchedComparisons.join(", ")}`}
          >
            <span className={`badge gap-1 ${matchBadge.className}`}>
              <matchBadge.Icon className="relative top-px size-3" aria-hidden />
              {matchBadge.label}
            </span>
          </div>
        ) : (
          <span className={`badge gap-1 ${matchBadge.className}`}>
            <matchBadge.Icon className="relative top-px size-3" aria-hidden />
            {matchBadge.label}
          </span>
        )}
        {(song.mismatchedComparisons?.length ?? 1 > 0) ? (
          <button
            type="button"
            onClick={() => downloadSong(song.downloadUrl)}
            className="btn btn-primary btn-sm"
          >
            <Download className="size-4" aria-hidden />
            Download
          </button>
        ) : null}
        <div className="flex gap-2">
          <span className="badge gap-1">
            <Download className="size-3" aria-hidden />
            {song.downloadCount.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
};

export default DownloadSongRow;
