"use server";

import { execFile } from "node:child_process";
import path from "node:path";
import { promisify } from "node:util";
import { Song } from "@/types";
import { resolveEnv } from "@/utilities/environment";

const execFileAsync = promisify(execFile);

export const revealSong = async (song: Song): Promise<void> => {
  const songsDirectory = resolveEnv("SONGS_PATH");
  const resolvedBase = path.resolve(songsDirectory);
  const targetPath = path.resolve(resolvedBase, song.directory);

  if (process.platform === "darwin") {
    await execFileAsync("open", [targetPath]);
  } else if (process.platform === "win32") {
    // explorer.exe often returns a non-zero exit code even on success
    await execFileAsync("explorer.exe", [targetPath], { windowsVerbatimArguments: false }).catch(
      () => undefined,
    );
  } else if (process.platform === "linux") {
    await execFileAsync("xdg-open", [targetPath]);
  }
};
