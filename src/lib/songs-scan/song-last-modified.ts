import { statSync } from "node:fs";
import { join } from "node:path";
import { findChartFile } from "@/lib/songs-scan/checksum";

/** Latest create/edit time across song.ini and the chart file used for the checksum. */
export function computeSongLastModifiedMs(songDir: string): number {
  const files = [join(songDir, "song.ini"), findChartFile(songDir)];

  return Math.max(
    ...files.flatMap((file) => {
      const stats = statSync(file);
      return [stats.birthtimeMs, stats.mtimeMs];
    }),
  );
}
