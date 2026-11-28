"use client";

import { isLocalhost } from "@/utilities/is-localhost";
import dynamic from "next/dynamic";
import { FolderOpen } from "lucide-react";
import { Song } from "@/types";
import { revealSong } from "@/components/song-directory-button/actions";

interface Props {
  song: Song;
}

const SongDirectoryButton = ({ song }: Props) => {
  if (!isLocalhost()) return null;

  const handleClick = () => {
    void revealSong(song);
  };

  return (
    <button className="btn btn-primary" onClick={handleClick}>
      <FolderOpen className="w-4 h-4" /> Open song directory
    </button>
  );
};

export default dynamic(() => Promise.resolve(SongDirectoryButton), {
  ssr: false,
});
