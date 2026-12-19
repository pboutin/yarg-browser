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

const charterComparator: MatchComparator = (downloadableSong, existingSong) =>
  sanitizeString(existingSong.charter ?? "").includes(
    sanitizeString(downloadableSong.uploader),
  );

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

const matchComparators: MatchComparator[] = [
  charterComparator,
  artistComparator,
  albumComparator,
  yearComparator,
  instrumentsComparator,
];

export const calculateMatch = (
  downloadableSong: DownloadableSong,
  existingSong: Song,
): number => {
  if (
    sanitizeString(downloadableSong.name) !== sanitizeString(existingSong.name)
  ) {
    return 0;
  }

  const positiveMatches = matchComparators.filter((comparator) =>
    comparator(downloadableSong, existingSong),
  );

  return positiveMatches.length / matchComparators.length;
};
