import { DownloadableSong, Difficulty, Instrument, Song } from "@/types";
import { isDev } from "@/utilities/is-dev";
import { sanitizeString } from "@/utilities/sanitize-string";
import * as SongsRepository from "@/repositories/songs";
import fs from "node:fs";
import { findMismatchedComparisons } from "@/lib/download/existing-match";

const BASE_URL = "https://rhythmverse.co";
const SEARCH_URL = `${BASE_URL}/api/all/songfiles/search/live`;
const RECORDS_PER_PAGE = 25;
const MAX_PAGES = 10;
const DELAY_BETWEEN_CALLS_MS = 1000;
const DEBUG_FILE_PATH = "rhythmverse_debug.json";

interface RawSongFile {
  file_id: string;
  file_title: string | null;
  file_artist: string | null;
  file_album: string | null;
  file_genre: string | null;
  file_year: number | null;
  file_song_length: number | null;
  update_date: string | false | null;
  upload_date: string | false | null;
  download_url: string;
  download_page_url_full: string;
  downloads: number;
  author: {
    name: string;
    shortname?: string | null;
    songs: number;
    avatar_path?: string | null;
  } | null;
  user: string;
  difficulties: Record<
    string,
    Record<string, number | null | undefined> | unknown[]
  >;
  diff_drums?: number | null;
  diff_guitar?: number | null;
  diff_bass?: number | null;
  diff_vocals?: number | null;
  diff_keys?: number | null;
  diff_prokeys?: number | null;
  credits?: {
    instrument: Record<string, Array<{ name: string; shortname: string }>>;
  };
}

interface RawSongData {
  title: string | null;
  artist: string | null;
  genre: string | null;
  song_length: number | null;
  album_art: string | null;
}

interface RawSong {
  data: RawSongData;
  file: RawSongFile;
}

interface RawSearchResponse {
  status: string;
  data: {
    records: {
      total_filtered: number;
      returned: number;
    };
    // The API returns `false` instead of an empty array when nothing matches.
    songs: RawSong[] | false;
  };
}

const INSTRUMENT_KEYS: Record<string, Instrument> = {
  drums: Instrument.FourLaneDrums,
  guitar: Instrument.FiveFretGuitar,
  bass: Instrument.FiveFretBass,
  vocals: Instrument.Vocals,
  keys: Instrument.Keys,
  prokeys: Instrument.ProKeys,
};

const DIFFICULTY_KEYS: Array<[string, Difficulty]> = [
  ["e", Difficulty.Easy],
  ["m", Difficulty.Medium],
  ["h", Difficulty.Hard],
  ["x", Difficulty.Expert],
  ["x_plus", Difficulty.ExpertPlus],
];

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const buildFormBody = (text: string, page: number) =>
  new URLSearchParams({
    "sort[0][sort_by]": "update_date",
    "sort[0][sort_order]": "DESC",
    data_type: "full",
    text,
    page: String(page),
    records: String(RECORDS_PER_PAGE),
  });

const fetchPage = async (text: string, page: number) => {
  const response = await fetch(SEARCH_URL, {
    method: "POST",
    body: buildFormBody(text, page),
  });

  if (!response.ok) {
    throw new Error(`RhythmVerse search failed with status ${response.status}`);
  }

  const json = (await response.json()) as RawSearchResponse;

  if (json.status !== "success") {
    fs.writeFileSync(DEBUG_FILE_PATH, JSON.stringify(json, null, 2));
    throw new Error("RhythmVerse search returned an unsuccessful status");
  }

  console.log(json.data);

  return { ...json.data, songs: json.data.songs || [] };
};

// A difficulty is available when its count is at least 1; "all" is ignored.
// The API often returns an empty array instead of level counts, in which case
// the flat `diff_<instrument>` rating (> 0) marks the chart as present. Its
// level is unknown, so it is reported as Expert.
const toInstrumentDifficulties = (
  file: RawSongFile,
): Partial<Record<Instrument, Difficulty[]>> => {
  const result: Partial<Record<Instrument, Difficulty[]>> = {};

  for (const [key, instrument] of Object.entries(INSTRUMENT_KEYS)) {
    const levels = file.difficulties?.[key];
    const available = DIFFICULTY_KEYS.filter(
      ([levelKey]) => !Array.isArray(levels) && Number(levels?.[levelKey]) >= 1,
    ).map(([, difficulty]) => difficulty);

    if (available.length > 0) {
      result[instrument] = available;
      continue;
    }

    const flatRating = file[`diff_${key}` as keyof RawSongFile];
    if (Number(flatRating) >= 1) result[instrument] = [Difficulty.Expert];
  }

  return result;
};

const toCreditedCharters = (file: RawSongFile): string[] => {
  const names = new Set<string>();
  const addName = (name: string | null | undefined) => {
    if (name) names.add(name);
  };

  addName(file.author?.name);
  addName(file.author?.shortname);

  for (const credits of Object.values(file.credits?.instrument ?? {})) {
    for (const credit of credits) {
      addName(credit.name);
      addName(credit.shortname);
    }
  }

  return [...names];
};

const parseDate = (value: string | false | null | undefined): Date | null => {
  if (!value) return null;

  const date = new Date(value.replace(" ", "T"));
  return Number.isNaN(date.getTime()) ? null : date;
};

const toAssetUrl = (path: string | null | undefined) => {
  if (!path) return null;
  return /^https?:\/\//.test(path) ? path : `${BASE_URL}${path}`;
};

const toDownloadableSong = (
  { data, file }: RawSong,
  existingSongs: Song[],
): DownloadableSong => {
  const uploader = file.author?.name || file.user || "";
  const downloadableSong: DownloadableSong = {
    id: file.file_id,
    name: file.file_title || data.title || file.file_id,
    artist: file.file_artist || data.artist || "",
    album: file.file_album || null,
    genre: file.file_genre || data.genre || null,
    year: file.file_year?.toString() || null,
    length: file.file_song_length || data.song_length || null,
    albumArtUrl: toAssetUrl(data.album_art),
    uploader,
    uploaderSearch: file.author?.shortname || uploader,
    uploaderAvatarUrl: toAssetUrl(file.author?.avatar_path),
    uploaderSongCount: file.author?.songs ?? 0,
    updatedAt: parseDate(file.update_date) ?? parseDate(file.upload_date),
    downloadUrl: file.download_page_url_full,
    downloadCount: file.downloads,
    instrumentDifficulties: toInstrumentDifficulties(file),
    mismatchedComparisons: null,
    creditedCharters: toCreditedCharters(file),
  };

  let bestMismatchedComparisons = null;

  for (const existingSong of existingSongs) {
    const currentMismatchedComparisons = findMismatchedComparisons(
      downloadableSong,
      existingSong,
    );
    if (
      currentMismatchedComparisons &&
      (bestMismatchedComparisons === null ||
        currentMismatchedComparisons.length < bestMismatchedComparisons.length)
    ) {
      bestMismatchedComparisons = currentMismatchedComparisons;
    }
    if (currentMismatchedComparisons?.length === 0) break;
  }

  downloadableSong.mismatchedComparisons = bestMismatchedComparisons;

  return downloadableSong;
};

export const searchDownloadableSongs = async (
  text: string,
): Promise<DownloadableSong[]> => {
  let rawSongs: RawSong[] = [];

  if (isDev() && text === "debug" && fs.existsSync(DEBUG_FILE_PATH)) {
    console.warn("Using debug file for search results");
    rawSongs = JSON.parse(fs.readFileSync(DEBUG_FILE_PATH, "utf-8"));
  } else {
    const firstPage = await fetchPage(text, 1);
    const totalPages = Math.min(
      Math.ceil(firstPage.records.total_filtered / RECORDS_PER_PAGE),
      MAX_PAGES,
    );

    rawSongs = [...firstPage.songs];

    for (let page = 2; page <= totalPages; page++) {
      await sleep(DELAY_BETWEEN_CALLS_MS);

      const { songs: pageSongs } = await fetchPage(text, page);
      if (pageSongs.length === 0) break;

      rawSongs.push(...pageSongs);
    }

    fs.writeFileSync(DEBUG_FILE_PATH, JSON.stringify(rawSongs, null, 2));
  }

  const sanitizedArtists = new Set(
    rawSongs.map((song) =>
      sanitizeString(song.file.file_artist || song.data.artist || ""),
    ),
  );
  const existingSongs = await SongsRepository.getAllForSanitizedArtists(
    Array.from(sanitizedArtists),
  );

  return rawSongs.map((rawSong) => toDownloadableSong(rawSong, existingSongs));
};
