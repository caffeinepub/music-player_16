import { useCallback, useEffect, useState } from "react";
import type { LocalTrack } from "../types/music";

const TRACKS_KEY = "spotify_tracks";
const LIKED_KEY = "spotify_liked";

function loadTracks(): LocalTrack[] {
  try {
    const raw = localStorage.getItem(TRACKS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function loadLiked(): Set<string> {
  try {
    const raw = localStorage.getItem(LIKED_KEY);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
}

export function useTracks() {
  const [tracks, setTracks] = useState<LocalTrack[]>(loadTracks);
  const [liked, setLiked] = useState<Set<string>>(loadLiked);

  useEffect(() => {
    localStorage.setItem(TRACKS_KEY, JSON.stringify(tracks));
  }, [tracks]);

  useEffect(() => {
    localStorage.setItem(LIKED_KEY, JSON.stringify([...liked]));
  }, [liked]);

  const addTrack = useCallback((track: LocalTrack) => {
    setTracks((prev) => [track, ...prev]);
  }, []);

  const updateTrack = useCallback(
    (id: string, updates: Partial<LocalTrack>) => {
      setTracks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, ...updates } : t)),
      );
    },
    [],
  );

  const deleteTrack = useCallback((id: string) => {
    setTracks((prev) => prev.filter((t) => t.id !== id));
    setLiked((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);

  const toggleLike = useCallback((id: string) => {
    setLiked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const isLiked = useCallback((id: string) => liked.has(id), [liked]);

  return {
    tracks,
    addTrack,
    updateTrack,
    deleteTrack,
    toggleLike,
    isLiked,
    liked,
  };
}
