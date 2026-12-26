"use client";

import SearchInput from "@/components/search-input";
import Instruments from "@/components/instruments";
import classNames from "classnames";
import { DownloadableSong, Instrument } from "@/types";
import {
  ChangeEvent,
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { sanitizeString } from "@/utilities/sanitize-string";
import { searchDownloads } from "./actions";
import DownloadSongRow from "./song-row";
import ScreenLayout from "@/components/screen-layout";

type Status = "idle" | "loading" | "done" | "error";
type Sort = "recent" | "popular";

const SORT_OPTIONS: Array<{ value: Sort; label: string }> = [
  { value: "recent", label: "Most recents" },
  { value: "popular", label: "Most popular" },
];

const FILTERABLE_INSTRUMENTS = [
  Instrument.FourLaneDrums,
  Instrument.FiveFretGuitar,
  Instrument.FiveFretBass,
  Instrument.Vocals,
  Instrument.Keys,
  Instrument.ProKeys,
];

interface Props {
  initialQuery?: string;
}

const DownloadScreen = ({ initialQuery = "" }: Props) => {
  const [query, setQuery] = useState(initialQuery);
  const [songs, setSongs] = useState<DownloadableSong[]>([]);
  const [status, setStatus] = useState<Status>(
    initialQuery.trim() ? "loading" : "idle",
  );
  const [inlineSearch, setInlineSearch] = useState("");
  const [selectedInstruments, setSelectedInstruments] = useState<Instrument[]>(
    [],
  );
  const [sort, setSort] = useState<Sort>("recent");
  const latestRequestRef = useRef(0);

  const filteredSongs = useMemo(() => {
    const sanitizedSearch = sanitizeString(inlineSearch);

    const filtered = songs.filter(
      (song) =>
        (!sanitizedSearch ||
          sanitizeString(song.name).includes(sanitizedSearch)) &&
        selectedInstruments.every(
          (instrument) => !!song.instrumentDifficulties[instrument],
        ),
    );

    // API results are already sorted by most recent
    if (sort === "recent") return filtered;

    return filtered.sort((a, b) => b.downloadCount - a.downloadCount);
  }, [songs, inlineSearch, selectedInstruments, sort]);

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

  const handleInlineSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setInlineSearch(event.target.value);
  };

  const handleInstrumentToggle = (instrument: Instrument) => {
    setSelectedInstruments((previous) =>
      previous.includes(instrument)
        ? previous.filter((value) => value !== instrument)
        : [...previous, instrument],
    );
  };

  return (
    <ScreenLayout
      className="flex-col"
      sidePanel={
        <div className="flex flex-col gap-8 p-4">
          <div className="join w-full">
            {SORT_OPTIONS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                className={classNames("btn join-item flex-1", {
                  "btn-primary": sort === value,
                })}
                onClick={() => setSort(value)}
              >
                {label}
              </button>
            ))}
          </div>

          <h2 className="text-white uppercase font-extrabold text-xl">
            additional filters
          </h2>

          <SearchInput
            value={inlineSearch}
            placeholder="Filter by song name…"
            onChange={handleInlineSearchChange}
          />

          <div className="flex flex-col gap-2">
            <h2 className="text-white uppercase font-extrabold text-l">
              charted for
            </h2>

            <Instruments
              instruments={FILTERABLE_INSTRUMENTS}
              active={selectedInstruments}
              onClick={handleInstrumentToggle}
            />
          </div>
        </div>
      }
    >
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

        {status === "done" && filteredSongs.length === 0 ? (
          <p className="p-8 text-center text-secondary">No songs found.</p>
        ) : null}

        {status === "done"
          ? filteredSongs.map((song) => (
              <DownloadSongRow key={song.id} song={song} />
            ))
          : null}
      </div>
    </ScreenLayout>
  );
};

export default DownloadScreen;
