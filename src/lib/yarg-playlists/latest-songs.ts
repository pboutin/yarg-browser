import { randomUUID } from "node:crypto";
import { readPlaylists, updatePlaylist } from "@/lib/yarg-playlists";

export const LATEST_SONGS_PLAYLIST_NAME = "Latest 100 songs";
const LATEST_SONGS_LIMIT = 100;

export type SongRecency = {
  checksum: string;
  lastModifiedMs: number;
};

/** Rewrites the "Latest 100 songs" playlist, most recent first. Returns the written file path. */
export function syncLatestSongsPlaylist(songs: SongRecency[]): string {
  const newestFirst = [...songs].sort(
    (a, b) => b.lastModifiedMs - a.lastModifiedMs,
  );
  const songHashes = [
    ...new Set(newestFirst.map((song) => song.checksum)),
  ].slice(0, LATEST_SONGS_LIMIT);

  const existing = readPlaylists().find(
    ({ playlist }) => playlist.Name === LATEST_SONGS_PLAYLIST_NAME,
  );

  updatePlaylist({
    Name: LATEST_SONGS_PLAYLIST_NAME,
    Author: "You",
    Id: existing?.playlist.Id ?? randomUUID(),
    SongHashes: songHashes,
    Ephemeral: false,
    Count: songHashes.length,
  });
}
