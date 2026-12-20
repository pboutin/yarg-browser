import { DownloadableSong, Song } from "@/types";
import { sanitizeString } from "@/utilities/sanitize-string";

type MatchComparator = (
  downloadableSong: DownloadableSong,
  existingSong: Song,
) => boolean;

/**
 * Compares two optional strings after sanitizing them.
 * Missing or empty values never match, so two blank fields aren't treated as equal.
 */
const sanitizedEquals = (
  a: string | null | undefined,
  b: string | null | undefined,
): boolean => {
  if (!a || !b) return false;
  const sanitizedA = sanitizeString(a);
  return sanitizedA !== "" && sanitizedA === sanitizeString(b);
};

const charterComparator: MatchComparator = (downloadableSong, existingSong) => {
  const existingCharter = sanitizeString(existingSong.charter ?? "");

  if (existingCharter.includes(sanitizeString(downloadableSong.uploader))) {
    return true;
  }

  return downloadableSong.creditedCharters.some(
    (charter) => sanitizeString(charter) === existingCharter,
  );
};

const artistComparator: MatchComparator = (downloadableSong, existingSong) =>
  sanitizedEquals(downloadableSong.artist, existingSong.artist);

const albumComparator: MatchComparator = (downloadableSong, existingSong) =>
  sanitizedEquals(downloadableSong.album, existingSong.album);

const yearComparator: MatchComparator = (downloadableSong, existingSong) =>
  downloadableSong.year !== null &&
  existingSong.year !== null &&
  downloadableSong.year === existingSong.year;

const instrumentsComparator: MatchComparator = (
  downloadableSong,
  existingSong,
) => {
  const downloadableInstruments = new Set(
    Object.keys(downloadableSong.instrumentDifficulties).map(Number),
  );
  const existingInstruments = new Set(existingSong.instruments);

  return [...downloadableInstruments].every((instrument) =>
    existingInstruments.has(instrument),
  );
};

const matchComparators: Array<[MatchComparator, string]> = [
  [charterComparator, "charter"],
  [artistComparator, "artist"],
  [albumComparator, "album"],
  [yearComparator, "year"],
  [instrumentsComparator, "instruments"],
];

export const findMismatchedComparisons = (
  downloadableSong: DownloadableSong,
  existingSong: Song,
): string[] | null => {
  if (
    sanitizeString(downloadableSong.name) !== sanitizeString(existingSong.name)
  ) {
    return null;
  }

  return matchComparators
    .filter(([comparator]) => !comparator(downloadableSong, existingSong))
    .map(([, name]) => name);
};
