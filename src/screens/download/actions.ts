"use server";

import { searchDownloadableSongs } from "@/lib/download/rhythmverse";

export const searchDownloads = async (text: string) => {
  return searchDownloadableSongs(text);
};
