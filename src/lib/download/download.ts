"use server";

import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

/**
 * Opens a URL in the host machine's default browser. Runs on the Node process, not in the client.
 */
const openInHostBrowser = async (url: string): Promise<void> => {
  if (process.platform === "darwin") {
    await execFileAsync("open", [url]);
  } else if (process.platform === "win32") {
    // explorer.exe often returns a non-zero exit code even on success
    await execFileAsync("explorer.exe", [url]).catch(() => undefined);
  } else if (process.platform === "linux") {
    await execFileAsync("xdg-open", [url]);
  }
};

export const download = async (downloadUrl: string) => {
  await openInHostBrowser(downloadUrl);
  return;
};
