"use server";

import fs from "fs";
import { Song } from "@/types";
import * as SongsRepository from "@/repositories/songs";
import * as ScoresRepository from "@/repositories/scores";
import { readIniFile, writeIniFile } from "@/lib/songs-scan/ini-file";
import { computeSongChecksum } from "@/lib/songs-scan/checksum";
import { listChartedInstruments } from "@/lib/songs-scan/instruments";
import fetchOptimalAlbumImage from "@/lib/songs-scan/fetch-optimal-album-image";
import { computeSongLastModifiedMs } from "@/lib/songs-scan/song-last-modified";
import {
  syncLatestSongsPlaylist,
  SongRecency,
} from "@/lib/yarg-playlists/latest-songs";
import { resolveEnv } from "@/utilities/environment";
import { sanitizeString } from "@/utilities/sanitize-string";

export default async function scanAllSongs() {
  const SONGS_DIRECTORY = resolveEnv("SONGS_PATH");

  if (!SONGS_DIRECTORY) {
    console.error("SONGS_PATH env is not set");
    return;
  }

  const songsRecency: SongRecency[] = [];

  console.time("Runtime");
  for (const songDirectory of fs.readdirSync(SONGS_DIRECTORY)) {
    const currentSongDirectory = `${SONGS_DIRECTORY}/${songDirectory}`;
    const songIniPath = `${currentSongDirectory}/song.ini`;

    console.log(`Processing ${songDirectory}...`);

    if (!fs.existsSync(songIniPath)) {
      console.warn(`${songDirectory} has no song.ini`);
      continue;
    }

    const songIniContent = readIniFile(songIniPath);

    if (
      typeof songIniContent.artist === "string" &&
      (songIniContent.artist as string).endsWith(" (WaveGroup)")
    ) {
      songIniContent.artist = songIniContent.artist.replace(" (WaveGroup)", "");
      writeIniFile(songIniPath, {
        artist: songIniContent.artist,
      });
    }

    const activeChecksum = computeSongChecksum(currentSongDirectory);
    const instruments = listChartedInstruments(currentSongDirectory);

    songsRecency.push({
      checksum: activeChecksum,
      lastModifiedMs: computeSongLastModifiedMs(currentSongDirectory),
    });

    let existingSong: Song | null =
      await SongsRepository.getByChecksum(activeChecksum);

    if (!existingSong) {
      existingSong = await SongsRepository.getByDirectory(songDirectory);

      if (existingSong && existingSong.checksum !== activeChecksum) {
        const updatedRuns = await ScoresRepository.updateSongChecksum(
          existingSong.checksum,
          activeChecksum,
        );

        console.warn(
          `    Updated ${updatedRuns} runs for song ${songDirectory} due to checksum change.`,
        );
      }
    }

    let albumImageOptimized = existingSong?.albumImageOptimized ?? null;

    const shouldReprocessAlbumImage =
      songIniContent.album !== existingSong?.album ||
      songIniContent.artist !== existingSong?.artist;

    if (
      (albumImageOptimized === null || shouldReprocessAlbumImage) &&
      songIniContent.album &&
      songIniContent.artist
    ) {
      albumImageOptimized = await fetchOptimalAlbumImage(
        songIniContent.artist,
        songIniContent.album,
        currentSongDirectory,
      );
    }

    const song: Omit<Song, "id"> & { id?: string } = {
      id: existingSong?.id,
      name: songIniContent.name,
      directory: songDirectory,
      artist: songIniContent.artist,
      album: songIniContent.album,
      genre: songIniContent.genre,
      year: songIniContent.year,
      charter: songIniContent.charter,
      charterId: songIniContent.icon,
      length: parseInt(songIniContent.song_length, 10),
      checksum: activeChecksum,
      instruments,
      albumImageOptimized,
      sanitizedArtist: sanitizeString(songIniContent.artist),
    };

    await SongsRepository.upsert(song);
  }

  if (process.env.YARG_PLAYLISTS_PATH) {
    syncLatestSongsPlaylist(songsRecency);
    console.log("Updated latest songs playlist");
  } else {
    console.warn("YARG_PLAYLISTS_PATH env is not set, skipping playlists");
  }

  console.timeEnd("Runtime");

  const totalSongs = await SongsRepository.countAll();

  console.log(`Donezo. Total songs: ${totalSongs}`);
}
