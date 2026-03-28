import {
  Heart,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useRef } from "react";
import { usePlayer } from "../context/PlayerContext";

interface NowPlayingOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  isLiked: boolean;
  onToggleLike: () => void;
  onDeleteTrack: () => void;
}

function formatTime(secs: number): string {
  if (!secs || Number.isNaN(secs)) return "0:00";
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function NowPlayingOverlay({
  isOpen,
  onClose,
  isLiked,
  onToggleLike,
  onDeleteTrack,
}: NowPlayingOverlayProps) {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isShuffle,
    repeatMode,
    togglePlay,
    next,
    prev,
    seek,
    setVolume,
    toggleShuffle,
    toggleRepeat,
  } = usePlayer();

  const seekRef = useRef<HTMLInputElement>(null);
  const volRef = useRef<HTMLInputElement>(null);

  const progressPct = duration > 0 ? (currentTime / duration) * 100 : 0;

  const handleSeek = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = Number.parseFloat(e.target.value);
      seek((val / 100) * duration);
      if (seekRef.current) {
        seekRef.current.style.setProperty("--range-progress", `${val}%`);
      }
    },
    [seek, duration],
  );

  const handleVolume = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = Number.parseFloat(e.target.value);
      setVolume(val / 100);
      if (volRef.current) {
        volRef.current.style.setProperty("--range-progress", `${val}%`);
      }
    },
    [setVolume],
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 60 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          data-ocid="nowplaying.modal"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center"
          style={{ backgroundColor: "rgba(0,0,0,0.96)" }}
        >
          {/* Close */}
          <button
            type="button"
            data-ocid="nowplaying.close_button"
            onClick={onClose}
            className="absolute top-6 right-6 w-10 h-10 rounded-full flex items-center justify-center transition-colors hover:bg-white/10"
            style={{ color: "var(--sp-text-secondary)" }}
          >
            <X size={22} />
          </button>

          <div className="flex flex-col items-center gap-8 w-full max-w-sm px-8">
            {/* Album art */}
            <motion.img
              key={currentTrack?.id}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4 }}
              src={
                currentTrack?.albumArtUrl ||
                "/assets/generated/album-art-default.dim_300x300.jpg"
              }
              alt={currentTrack?.album ?? ""}
              className="w-72 h-72 rounded-lg object-cover shadow-[0_24px_80px_rgba(0,0,0,0.8)]"
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  "/assets/generated/album-art-default.dim_300x300.jpg";
              }}
            />

            {/* Track info + like + delete */}
            <div className="w-full flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p
                  className="text-xl font-bold truncate"
                  style={{ color: "var(--sp-text)" }}
                >
                  {currentTrack?.title ?? "—"}
                </p>
                <p
                  className="text-sm truncate"
                  style={{ color: "var(--sp-text-secondary)" }}
                >
                  {currentTrack?.artist || "Unknown Artist"}
                </p>
              </div>
              <div className="flex items-center gap-3 ml-4 flex-shrink-0">
                <button
                  type="button"
                  data-ocid="nowplaying.toggle"
                  onClick={onToggleLike}
                  className="transition-transform hover:scale-110 active:scale-95"
                  aria-label={isLiked ? "Unlike" : "Like"}
                  style={{
                    color: isLiked
                      ? "var(--sp-green)"
                      : "var(--sp-text-secondary)",
                  }}
                >
                  <Heart size={24} fill={isLiked ? "currentColor" : "none"} />
                </button>
                <button
                  type="button"
                  data-ocid="nowplaying.delete_button"
                  onClick={() => {
                    onDeleteTrack();
                    onClose();
                  }}
                  className="transition-transform hover:scale-110 active:scale-95"
                  aria-label="Delete track"
                  style={{ color: "#ef4444" }}
                >
                  <Trash2 size={22} />
                </button>
              </div>
            </div>

            {/* Progress */}
            <div className="w-full flex flex-col gap-1">
              <input
                ref={seekRef}
                type="range"
                min={0}
                max={100}
                value={progressPct}
                onChange={handleSeek}
                className="w-full"
                style={
                  {
                    "--range-progress": `${progressPct}%`,
                  } as React.CSSProperties
                }
                aria-label="Seek"
              />
              <div className="flex justify-between">
                <span
                  className="text-xs"
                  style={{ color: "var(--sp-text-secondary)" }}
                >
                  {formatTime(currentTime)}
                </span>
                <span
                  className="text-xs"
                  style={{ color: "var(--sp-text-secondary)" }}
                >
                  {formatTime(duration)}
                </span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={toggleShuffle}
                className="transition-colors"
                style={
                  isShuffle
                    ? { color: "var(--sp-green)" }
                    : { color: "var(--sp-text-secondary)" }
                }
                aria-label="Shuffle"
              >
                <Shuffle size={20} />
              </button>
              <button
                type="button"
                onClick={prev}
                className="transition-all hover:scale-110 active:scale-95"
                style={{ color: "var(--sp-text)" }}
                aria-label="Previous"
              >
                <SkipBack size={26} fill="currentColor" />
              </button>
              <button
                type="button"
                data-ocid="nowplaying.primary_button"
                onClick={togglePlay}
                className="w-14 h-14 rounded-full flex items-center justify-center transition-all hover:scale-105 active:scale-95 shadow-lg"
                style={{ backgroundColor: "var(--sp-green)", color: "#000" }}
                aria-label={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? (
                  <Pause size={26} fill="currentColor" />
                ) : (
                  <Play size={26} fill="currentColor" className="ml-1" />
                )}
              </button>
              <button
                type="button"
                onClick={next}
                className="transition-all hover:scale-110 active:scale-95"
                style={{ color: "var(--sp-text)" }}
                aria-label="Next"
              >
                <SkipForward size={26} fill="currentColor" />
              </button>
              <button
                type="button"
                onClick={toggleRepeat}
                className="relative transition-colors"
                style={
                  repeatMode !== "off"
                    ? { color: "var(--sp-green)" }
                    : { color: "var(--sp-text-secondary)" }
                }
                aria-label="Repeat"
              >
                {repeatMode === "one" ? (
                  <Repeat1 size={20} />
                ) : (
                  <Repeat size={20} />
                )}
                {repeatMode !== "off" && (
                  <span
                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
                    style={{ backgroundColor: "var(--sp-green)" }}
                  />
                )}
              </button>
            </div>

            {/* Volume */}
            <div className="w-full flex items-center gap-3">
              <Volume2
                size={18}
                style={{ color: "var(--sp-text-secondary)" }}
              />
              <input
                ref={volRef}
                type="range"
                min={0}
                max={100}
                value={volume * 100}
                onChange={handleVolume}
                className="flex-1"
                style={
                  {
                    "--range-progress": `${volume * 100}%`,
                  } as React.CSSProperties
                }
                aria-label="Volume"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
