import { useCallback, useEffect, useState } from "react";
import type { Album } from "../types/music";

const ALBUMS_KEY = "spotify_albums";

function loadAlbums(): Album[] {
  try {
    const raw = localStorage.getItem(ALBUMS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function useAlbums() {
  const [albums, setAlbums] = useState<Album[]>(loadAlbums);

  useEffect(() => {
    localStorage.setItem(ALBUMS_KEY, JSON.stringify(albums));
  }, [albums]);

  const createAlbum = useCallback((name: string) => {
    const album: Album = {
      id: `album-${Date.now()}`,
      name,
      trackIds: [],
      createdAt: Date.now(),
    };
    setAlbums((prev) => [album, ...prev]);
    return album;
  }, []);

  const deleteAlbum = useCallback((id: string) => {
    setAlbums((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const renameAlbum = useCallback((id: string, name: string) => {
    setAlbums((prev) => prev.map((a) => (a.id === id ? { ...a, name } : a)));
  }, []);

  const addTrackToAlbum = useCallback((albumId: string, trackId: string) => {
    setAlbums((prev) =>
      prev.map((a) =>
        a.id === albumId && !a.trackIds.includes(trackId)
          ? { ...a, trackIds: [...a.trackIds, trackId] }
          : a,
      ),
    );
  }, []);

  const removeTrackFromAlbum = useCallback(
    (albumId: string, trackId: string) => {
      setAlbums((prev) =>
        prev.map((a) =>
          a.id === albumId
            ? { ...a, trackIds: a.trackIds.filter((id) => id !== trackId) }
            : a,
        ),
      );
    },
    [],
  );

  return {
    albums,
    createAlbum,
    deleteAlbum,
    renameAlbum,
    addTrackToAlbum,
    removeTrackFromAlbum,
  };
}
