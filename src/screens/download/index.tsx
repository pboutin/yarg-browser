"use client";

import SearchInput from "@/components/search-input";
import { DownloadableSong } from "@/types";
import {
  ChangeEvent,
  FormEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { searchDownloads } from "./actions";
import DownloadSongRow from "./song-row";

type Status = "idle" | "loading" | "done" | "error";

interface Props {
  initialQuery?: string;
}

const DownloadScreen = ({ initialQuery = "" }: Props) => {
  const [query, setQuery] = useState(initialQuery);
  const [songs, setSongs] = useState<DownloadableSong[]>([]);
  const [status, setStatus] = useState<Status>(
    initialQuery.trim() ? "loading" : "idle",
  );
  const latestRequestRef = useRef(0);

  const fetchSongs = useCallback((text: string) => {
    const requestId = ++latestRequestRef.current;

    searchDownloads(text)
      .then((results) => {
        if (requestId !== latestRequestRef.current) return;
        setSongs(results);
        setStatus("done");
      })
      .catch(() => {
        if (requestId !== latestRequestRef.current) return;
        setSongs([]);
        setStatus("error");
      });
  }, []);

  useEffect(() => {
    const text = initialQuery.trim();
    if (text) fetchSongs(text);
  }, [initialQuery, fetchSongs]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const text = query.trim();
    if (!text) return;

    setStatus("loading");
    fetchSongs(text);
  };

  const handleQueryChange = (event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
  };

  return (
    <div className="flex h-full flex-col min-h-0 min-w-0">
      <form
        onSubmit={handleSubmit}
        className="py-4 px-4 w-full flex gap-4 sm:gap-8 items-center bg-black border-b-8 border-layout-light"
      >
        <div className="text-white uppercase font-extrabold text-2xl sm:text-4xl shrink-0">
          download
        </div>

        <div className="flex-1 min-w-0">
          <SearchInput
            value={query}
            placeholder="Search RhythmVerse…"
            onChange={handleQueryChange}
          />
        </div>

        <button type="submit" className="btn btn-primary shrink-0">
          Search
        </button>

        {status === "done" ? (
          <span className="text-white font-bold shrink-0 hidden sm:block">
            {songs.length} songs
          </span>
        ) : null}
      </form>

      <div className="flex-1 min-h-0 overflow-y-auto">
        {status === "idle" ? (
          <p className="p-8 text-center text-secondary">
            Search RhythmVerse for songs or artists.
          </p>
        ) : null}

        {status === "loading" ? (
          <div className="flex flex-col items-center justify-center gap-4 py-16 text-white">
            <span className="loading loading-spinner loading-lg text-primary" />
            <p>Searching RhythmVerse… this can take a few seconds.</p>
          </div>
        ) : null}

        {status === "error" ? (
          <div role="alert" className="alert alert-error m-4">
            Search failed. Please try again.
          </div>
        ) : null}

        {status === "done" && songs.length === 0 ? (
          <p className="p-8 text-center text-secondary">No songs found.</p>
        ) : null}

        {status === "done"
          ? songs.map((song) => <DownloadSongRow key={song.id} song={song} />)
          : null}
      </div>
    </div>
  );
};

export default DownloadScreen;
