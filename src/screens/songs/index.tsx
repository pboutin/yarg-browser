"use client";

import CharterIcon from "@/components/charter-icon";
import SongCount from "@/components/song-count";
import SearchInput from "@/components/search-input";
import useDebouncedValue from "@/hooks/use-debounced-value";
import ArtistHeader from "@/screens/songs/artist-header";
import SongSidePanel from "@/components/song-side-panel";
import { ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import classNames from "classnames";
import { useRouter } from "next/navigation";
import { search, SearchResult } from "./actions";
import Instruments from "@/components/instruments";
import { Song } from "@/types";
import { formatDistanceToNow } from "date-fns";
import { getSongsListCache, setSongsListCache } from "./list-cache";
import { Download } from "lucide-react";
import DownloadSearchButton from "@/components/download-search-button";

const SongsScreen = () => {
  const router = useRouter();
  const [cached] = useState(() => getSongsListCache());
  const shouldRestore = cached !== null && cached.songs.length > 0;

  const [query, setQuery] = useState(shouldRestore ? cached.query : "");
  const [songs, setSongs] = useState<SearchResult["songs"]>(() =>
    shouldRestore ? cached.songs : [],
  );
  const [total, setTotal] = useState<number | null>(
    shouldRestore ? cached.total : null,
  );
  const [hasMore, setHasMore] = useState(
    shouldRestore ? cached.hasMore : false,
  );
  const [selectedSong, setSelectedSong] = useState<Song | null>(() => {
    if (!shouldRestore || !cached.selectedSongId) return null;
    return (
      cached.songs.find((song) => song.id === cached.selectedSongId) ?? null
    );
  });
  const [deletedArtists, setDeletedArtists] = useState<string[]>([]);

  const pendingScrollTopRef = useRef<number>(0);
  const disabledSearchRef = useRef(shouldRestore);

  const debouncedQuery = useDebouncedValue(query, 1000);

  const searchQuery = useMemo(() => {
    return {
      query: debouncedQuery,
    };
  }, [debouncedQuery]);

  const [prevSearchQuery, setPrevSearchQuery] = useState(searchQuery);
  if (searchQuery !== prevSearchQuery) {
    setPrevSearchQuery(searchQuery);
    setSongs([]);
    setHasMore(false);
    setTotal(null);
  }

  useEffect(() => {
    if (disabledSearchRef.current) return;

    document.getElementById("songs-scroll")?.scrollTo(0, 0);
    let cancelled = false;

    search(searchQuery).then(({ songs, hasMore, total }) => {
      if (cancelled) return;
      setSongs(songs);
      setHasMore(hasMore);
      if (total !== null) setTotal(total);
    });

    return () => {
      cancelled = true;
    };
  }, [searchQuery]);

  const handleLoadMore = () => {
    search(searchQuery, songs.length).then(({ songs, hasMore }) => {
      setSongs((prevSongs) => prevSongs.concat(songs));
      setHasMore(hasMore);
    });
  };

  const handleScroll = (event: UIEvent) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    pendingScrollTopRef.current = target.scrollTop;
  };

  const handleNavigatingToSong = (song: Song) => {
    setSongsListCache({
      query,
      songs,
      hasMore,
      total,
      selectedSongId: song.id,
      scrollTop: pendingScrollTopRef.current,
    });
    router.push(`/song/${song.id}`);
  };

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    disabledSearchRef.current = false;
    setQuery(event.target.value);
  };

  const handleDeleted = (song: Song) => {
    setSongs((prevSongs) => prevSongs.filter((s) => s.id !== song.id));
    setSelectedSong(null);
    setDeletedArtists((prevDeletedArtists) => [
      ...prevDeletedArtists,
      song.artist,
    ]);
  };

  return (
    <>
      <div className="flex h-full">
        <div className="flex flex-1 flex-col min-h-0 min-w-0">
          <div className="py-4 px-4 w-full gap-6 bg-black border-b-8 border-layout-light items-center">
            <div className="flex gap-4 sm:gap-8 items-center">
              <div className="flex gap-4 sm:gap-8 flex-1 min-w-0 items-center">
                <div className="text-white uppercase font-extrabold text-2xl sm:text-4xl shrink-0">
                  library
                </div>

                <SearchInput
                  value={query}
                  placeholder="Search songs or artists…"
                  onChange={handleSearchChange}
                />
              </div>

              <div className="shrink-0">
                {total ? <SongCount count={total} /> : null}
              </div>
            </div>
          </div>

          <div id="songs-scroll" className="flex-1 min-h-0 overflow-y-auto">
            <InfiniteScroll
              dataLength={songs.length}
              next={handleLoadMore}
              hasMore={hasMore}
              loader={<h4>Loading...</h4>}
              scrollableTarget="songs-scroll"
              initialScrollY={cached?.scrollTop ?? 0}
              onScroll={handleScroll}
            >
              {songs.map((song, index) => {
                const shouldRenderArtistHeader =
                  index === 0 || songs[index - 1].artist !== song.artist;

                return (
                  <div key={song.id}>
                    {shouldRenderArtistHeader ? (
                      <ArtistHeader
                        deletedArtists={deletedArtists}
                        artist={song.artist}
                        searchQuery={searchQuery}
                      />
                    ) : null}

                    <div
                      className={classNames(
                        "flex items-center gap-4 px-4 h-14 rounded cursor-pointer border-y border-layout-dark hover:bg-layout-dark",
                        {
                          "bg-layout-light": song.id === selectedSong?.id,
                        },
                      )}
                      onClick={() => setSelectedSong(song)}
                      onDoubleClick={() => handleNavigatingToSong(song)}
                    >
                      <CharterIcon charterId={song.charterId} size={32} />

                      <div className="flex-1 min-w-0 flex items-center">
                        <DownloadSearchButton search={song.name}>
                          <span
                            className={classNames(
                              "text-xl truncate",
                              song.id === selectedSong?.id
                                ? "text-white font-bold"
                                : "text-primary",
                            )}
                          >
                            {song.name}
                          </span>
                        </DownloadSearchButton>

                        {song.album ? (
                          <DownloadSearchButton search={song.album}>
                            <span
                              className={classNames(
                                "text-base ml-2 hidden sm:block truncate",
                                song.id === selectedSong?.id
                                  ? "text-white font-bold"
                                  : "text-secondary",
                              )}
                            >
                              {song.album}
                            </span>
                          </DownloadSearchButton>
                        ) : null}
                      </div>

                      {song.latestPlayedAt ? (
                        <div
                          className={classNames(
                            "ml-auto shrink-0 whitespace-nowrap text-sm italic font-semibold hidden xl:block",
                            song.id === selectedSong?.id
                              ? "text-white font-bold"
                              : "text-secondary",
                          )}
                        >
                          Last played{" "}
                          {formatDistanceToNow(song.latestPlayedAt, {
                            addSuffix: true,
                          })}
                        </div>
                      ) : null}

                      <div className="max-w-2/5 min-w-0 overflow-x-auto">
                        <Instruments
                          instruments={song.instruments}
                          instrumentPersonalBests={song.personalBests}
                          size={42}
                          className="w-max justify-end"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </InfiniteScroll>
          </div>
        </div>

        {selectedSong ? (
          <SongSidePanel song={selectedSong} onDeleted={handleDeleted} />
        ) : null}
      </div>
    </>
  );
};

export default SongsScreen;
