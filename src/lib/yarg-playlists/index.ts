import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { resolveEnv } from "@/utilities/environment";

export type YargPlaylist = {
  Name: string;
  Author: string;
  Id: string;
  SongHashes: string[];
  Ephemeral: boolean;
  Count: number;
};

export type StoredYargPlaylist = {
  filePath: string;
  playlist: YargPlaylist;
};

function getPlaylistsDirectory(): string {
  return resolveEnv("YARG_PLAYLISTS_PATH");
}

function buildFileName(playlist: YargPlaylist): string {
  const safeName = playlist.Name.replace(/[\\/:*?"<>|]/g, "_");

  return `${safeName}.${playlist.Id.slice(0, 8)}.json`;
}

export function readPlaylists(): StoredYargPlaylist[] {
  const directory = getPlaylistsDirectory();

  if (!existsSync(directory)) {
    return [];
  }

  return readdirSync(directory)
    .filter((fileName) => fileName.endsWith(".json"))
    .flatMap((fileName) => {
      const filePath = join(directory, fileName);

      try {
        const playlist = JSON.parse(
          readFileSync(filePath, "utf8"),
        ) as YargPlaylist;

        if (typeof playlist.Id !== "string") {
          throw new Error("missing Id");
        }

        return [{ filePath, playlist }];
      } catch {
        console.warn(`Skipping unreadable playlist ${fileName}`);
        return [];
      }
    });
}

/** Creates or rewrites the playlist matching its Id, moving the file if its name changed. */
export function updatePlaylist(playlist: YargPlaylist): void {
  const directory = getPlaylistsDirectory();
  mkdirSync(directory, { recursive: true });

  const filePath = join(directory, buildFileName(playlist));
  const existing = readPlaylists().find(
    ({ playlist: stored }) => stored.Id === playlist.Id,
  );

  writeFileSync(filePath, JSON.stringify(playlist, null, 2));

  if (existing && existing.filePath !== filePath) {
    unlinkSync(existing.filePath);
  }
}

export function deletePlaylist(id: string): boolean {
  const existing = readPlaylists().find(({ playlist }) => playlist.Id === id);

  if (!existing) {
    return false;
  }

  unlinkSync(existing.filePath);
  return true;
}
