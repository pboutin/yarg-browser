import prismaClient from "@/repositories/_prisma-client";
import { Song as PrismaSong } from "@/generated/prisma/client";
import { Song } from "@/types";
const PER_PAGE = 20;

export interface SearchQuery {
  query: string;
}

const parseSong = (song: PrismaSong): Song => {
  return {
    ...song,
    instruments: JSON.parse(song.instrumentsJson),
  };
};
const parseSongs = (songs: PrismaSong[]): Song[] => songs.map(parseSong);

const prismaSearchQuery = (searchQuery: SearchQuery) => {
  return {
    AND: searchQuery.query.split(" ").map((subQuery) => ({
      OR: [
        { name: { contains: subQuery } },
        { artist: { contains: subQuery } },
      ],
    })),
  };
};

export const get = async (id: string): Promise<Song | null> => {
  const song = await prismaClient.song.findUnique({
    where: { id },
  });

  return song ? parseSong(song) : null;
};

export const getByChecksum = async (checksum: string): Promise<Song | null> => {
  const song = await prismaClient.song.findUnique({
    where: { checksum },
  });

  return song ? parseSong(song) : null;
};

export const getAllForSanitizedArtists = async (
  sanitizedArtists: string[],
): Promise<Song[]> => {
  const songs = await prismaClient.song.findMany({
    where: { sanitizedArtist: { in: sanitizedArtists } },
  });

  return parseSongs(songs);
};

export const getByDirectory = async (
  directory: string,
): Promise<Song | null> => {
  const song = await prismaClient.song.findUnique({
    where: { directory },
  });

  return song ? parseSong(song) : null;
};

export const countAll = async () => {
  return await prismaClient.song.count();
};

export const search = async (
  searchQuery: SearchQuery,
  skip: number = 0,
): Promise<{ total: number; songs: Song[]; hasMore: boolean }> => {
  const songs = await prismaClient.song.findMany({
    where: prismaSearchQuery(searchQuery),
    orderBy: [{ artist: "asc" }, { name: "asc" }],
    take: PER_PAGE + 1,
    skip,
  });

  const total = await prismaClient.song.count({
    where: prismaSearchQuery(searchQuery),
  });

  return {
    total,
    songs: parseSongs(songs.slice(0, PER_PAGE)),
    hasMore: songs.length > PER_PAGE,
  };
};

export const countForArtist = async (
  artist: string,
  searchQuery?: SearchQuery,
) => {
  const count = await prismaClient.song.count({
    where: {
      ...(searchQuery ? prismaSearchQuery(searchQuery) : {}),
      artist,
    },
  });

  return count;
};

export const upsert = async (song: Omit<Song, "id"> & { id?: string }) => {
  const { instruments, ...rest } = song;
  const data = {
    ...rest,
    instrumentsJson: JSON.stringify(instruments),
  };

  if (song.id) {
    return await prismaClient.song.update({
      where: { id: song.id },
      data,
    });
  } else {
    return await prismaClient.song.create({
      data,
    });
  }
};

export const destroy = async (songId: string) => {
  await prismaClient.song.delete({
    where: { id: songId },
  });
};
