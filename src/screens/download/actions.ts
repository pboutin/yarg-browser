"use server";

import { searchDownloadableSongs } from "@/lib/download/rhythmverse";
import { download } from "@/lib/download/download";
2;
export const searchDownloads = async (text: string) => {
  return searchDownloadableSongs(text);
};

export const downloadSong = async (downloadUrl: string) => {
  await download(downloadUrl);
};
