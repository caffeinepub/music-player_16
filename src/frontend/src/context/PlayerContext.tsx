import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { LocalTrack } from "../types/music";

interface PlayerState {
  queue: LocalTrack[];
  currentIndex: number;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isShuffle: boolean;
  repeatMode: "off" | "all" | "one";
}

interface PlayerActions {
  playTrack: (track: LocalTrack, queue?: LocalTrack[]) => void;
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  seek: (time: number) => void;
  setVolume: (vol: number) => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  addToQueue: (track: LocalTrack) => void;
  setQueue: (tracks: LocalTrack[]) => void;
}

type PlayerContextType = PlayerState &
  PlayerActions & {
    currentTrack: LocalTrack | null;
  };

const PlayerContext = createContext<PlayerContextType | null>(null);

export function PlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(new Audio());
  const [queue, setQueueState] = useState<LocalTrack[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.8);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<"off" | "all" | "one">("off");

  const currentTrack =
    currentIndex >= 0 && currentIndex < queue.length
      ? queue[currentIndex]
      : null;

  // Media Session API
  useEffect(() => {
    if (!currentTrack || !navigator.mediaSession) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: currentTrack.title,
      artist: currentTrack.artist || "Unknown Artist",
      album: currentTrack.album || "",
      artwork: currentTrack.albumArtUrl
        ? [
            {
              src: currentTrack.albumArtUrl,
              sizes: "300x300",
              type: "image/jpeg",
            },
          ]
        : [],
    });
  }, [currentTrack]);

  // Media Session action handlers
  const nextRef = useRef<() => void>(() => {});
  const prevRef = useRef<() => void>(() => {});
  const togglePlayRef = useRef<() => void>(() => {});

  useEffect(() => {
    if (!navigator.mediaSession) return;
    navigator.mediaSession.setActionHandler("play", () =>
      togglePlayRef.current(),
    );
    navigator.mediaSession.setActionHandler("pause", () =>
      togglePlayRef.current(),
    );
    navigator.mediaSession.setActionHandler("previoustrack", () =>
      prevRef.current(),
    );
    navigator.mediaSession.setActionHandler("nexttrack", () =>
      nextRef.current(),
    );
  }, []);

  // Audio event listeners
  useEffect(() => {
    const audio = audioRef.current;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onDurationChange = () => setDuration(audio.duration || 0);
    const onEnded = () => {
      if (repeatMode === "one") {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      } else if (repeatMode === "all" || currentIndex < queue.length - 1) {
        setCurrentIndex((prev) => {
          const next = prev + 1 >= queue.length ? 0 : prev + 1;
          return next;
        });
      } else {
        setIsPlaying(false);
      }
    };
    const onPlay = () => {
      setIsPlaying(true);
      if (navigator.mediaSession) {
        navigator.mediaSession.playbackState = "playing";
      }
    };
    const onPause = () => {
      setIsPlaying(false);
      if (navigator.mediaSession) {
        navigator.mediaSession.playbackState = "paused";
      }
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("durationchange", onDurationChange);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);

    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("durationchange", onDurationChange);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
    };
  }, [repeatMode, currentIndex, queue.length]);

  // When currentIndex or queue changes, load the track
  useEffect(() => {
    const audio = audioRef.current;
    if (currentIndex >= 0 && currentIndex < queue.length) {
      const track = queue[currentIndex];
      if (audio.src !== track.audioUrl) {
        audio.src = track.audioUrl;
        audio.load();
      }
      audio.play().catch(() => {});
    }
  }, [currentIndex, queue]);

  // Volume
  useEffect(() => {
    audioRef.current.volume = volume;
  }, [volume]);

  const playTrack = useCallback(
    (track: LocalTrack, newQueue?: LocalTrack[]) => {
      if (newQueue) {
        setQueueState(newQueue);
        const idx = newQueue.findIndex((t) => t.id === track.id);
        setCurrentIndex(idx >= 0 ? idx : 0);
      } else {
        const idx = queue.findIndex((t) => t.id === track.id);
        if (idx >= 0) {
          if (idx === currentIndex) {
            audioRef.current.play().catch(() => {});
          } else {
            setCurrentIndex(idx);
          }
        } else {
          setQueueState((prev) => [...prev, track]);
          setCurrentIndex(queue.length);
        }
      }
    },
    [queue, currentIndex],
  );

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (isPlaying) {
      audio.pause();
    } else {
      audio.play().catch(() => {});
    }
  }, [isPlaying]);

  const next = useCallback(() => {
    if (queue.length === 0) return;
    if (isShuffle) {
      const idx = Math.floor(Math.random() * queue.length);
      setCurrentIndex(idx);
    } else {
      setCurrentIndex((prev) => (prev + 1) % queue.length);
    }
  }, [queue.length, isShuffle]);

  const prev = useCallback(() => {
    if (queue.length === 0) return;
    if (audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      return;
    }
    setCurrentIndex((prev) => (prev - 1 + queue.length) % queue.length);
  }, [queue.length]);

  const seek = useCallback((time: number) => {
    audioRef.current.currentTime = time;
    setCurrentTime(time);
  }, []);

  const setVolume = useCallback((vol: number) => {
    setVolumeState(vol);
  }, []);

  const toggleShuffle = useCallback(() => setIsShuffle((s) => !s), []);

  const toggleRepeat = useCallback(() => {
    setRepeatMode((m) => (m === "off" ? "all" : m === "all" ? "one" : "off"));
  }, []);

  const addToQueue = useCallback((track: LocalTrack) => {
    setQueueState((prev) => {
      if (prev.find((t) => t.id === track.id)) return prev;
      return [...prev, track];
    });
  }, []);

  const setQueue = useCallback((tracks: LocalTrack[]) => {
    setQueueState(tracks);
  }, []);

  // Keep refs in sync for media session
  nextRef.current = next;
  prevRef.current = prev;
  togglePlayRef.current = togglePlay;

  return (
    <PlayerContext.Provider
      value={{
        queue,
        currentIndex,
        isPlaying,
        currentTime,
        duration,
        volume,
        isShuffle,
        repeatMode,
        currentTrack,
        playTrack,
        togglePlay,
        next,
        prev,
        seek,
        setVolume,
        toggleShuffle,
        toggleRepeat,
        addToQueue,
        setQueue,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used within PlayerProvider");
  return ctx;
}
