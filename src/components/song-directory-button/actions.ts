"use server";

import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { Song } from "@/types";
import { resolveEnv } from "@/utilities/environment";

const execFileAsync = promisify(execFile);

export const revealSong = async (song: Song): Promise<void> => {
  const SONGS_DIRECTORY = resolveEnv("SONGS_PATH");
  const songDirectory = `${SONGS_DIRECTORY}/${song.directory}`;

  // execFile takes arguments as an array, so the path is never parsed by a shell.
  if (process.platform === "darwin") {
    await execFileAsync("open", [songDirectory]);
  } else if (process.platform === "win32") {
    // explorer.exe returns exit code 1 even when it opens successfully
    await execFileAsync("explorer.exe", [songDirectory]).catch(() => undefined);
  } else if (process.platform === "linux") {
    await execFileAsync("xdg-open", [songDirectory]);
  }
};
