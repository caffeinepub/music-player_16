import { useQuery } from "@tanstack/react-query";
import type { LocalTrack } from "../types/music";
import { useActor } from "./useActor";

function trackToLocal(t: {
  id: string;
  title: string;
  artist: string;
  album: string;
  genre: string;
  duration: bigint;
  audioUrl: string;
  albumArtUrl: string;
}): LocalTrack {
  return {
    id: t.id,
    title: t.title,
    artist: t.artist,
    album: t.album,
    genre: t.genre,
    duration: Number(t.duration),
    audioUrl: t.audioUrl,
    albumArtUrl: t.albumArtUrl,
  };
}

export function useGetAllTracks() {
  const { actor, isFetching } = useActor();
  return useQuery<LocalTrack[]>({
    queryKey: ["tracks"],
    queryFn: async () => {
      if (!actor) return [];
      const tracks = await actor.getAllTracks();
      return tracks.map(trackToLocal);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllPlaylists() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["playlists"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPlaylists();
    },
    enabled: !!actor && !isFetching,
  });
}
