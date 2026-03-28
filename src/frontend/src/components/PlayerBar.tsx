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
  VolumeX,
} from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { usePlayer } from "../context/PlayerContext";
import { NowPlayingOverlay } from "./NowPlayingOverlay";

interface PlayerBarProps {
  isLiked: (id: string) => boolean;
  onToggleLike: (id: string) => void;
  onDeleteTrack: (id: string) => void;
}

function formatTime(secs: number): string {
  if (!secs || Number.isNaN(secs)) return "0:00";
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function PlayerBar({
  isLiked,
  onToggleLike,
  onDeleteTrack,
}: PlayerBarProps) {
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

  const [overlayOpen, setOverlayOpen] = useState(false);

  const progressPct = duration > 0 ? (currentTime / duration) * 100 : 0;
  const volumePct = volume * 100;

  const seekRef = useRef<HTMLInputElement>(null);
  const volRef = useRef<HTMLInputElement>(null);

  const handleSeekChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = Number.parseFloat(e.target.value);
      seek((val / 100) * duration);
      if (seekRef.current) {
        seekRef.current.style.setProperty("--range-progress", `${val}%`);
      }
    },
    [seek, duration],
  );

  const handleVolumeChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = Number.parseFloat(e.target.value);
      setVolume(val / 100);
      if (volRef.current) {
        volRef.current.style.setProperty("--range-progress", `${val}%`);
      }
    },
    [setVolume],
  );

  const liked = currentTrack ? isLiked(currentTrack.id) : false;

  return (
    <>
      <footer
        data-ocid="player.panel"
        className="fixed bottom-0 left-0 right-0 flex items-center px-4 z-50 border-t"
        style={{
          height: "90px",
          backgroundColor: "var(--sp-panel)",
          borderColor: "var(--sp-elevated)",
        }}
      >
        {/* Left: current track info */}
        <div className="flex items-center gap-3 w-64 min-w-0 flex-shrink-0">
          {currentTrack ? (
            <>
              <button
                type="button"
                onClick={() => setOverlayOpen(true)}
                className="flex-shrink-0 transition-transform hover:scale-105"
                aria-label="Open now playing"
              >
                <img
                  src={
                    currentTrack.albumArtUrl ||
                    "/assets/generated/album-art-default.dim_300x300.jpg"
                  }
                  alt={currentTrack.album}
                  className="w-14 h-14 rounded object-cover shadow-sp"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      "/assets/generated/album-art-default.dim_300x300.jpg";
                  }}
                />
              </button>
              <button
                type="button"
                onClick={() => setOverlayOpen(true)}
                className="min-w-0 text-left"
                aria-label="Open now playing"
              >
                <p
                  className="text-sm font-medium truncate hover:underline"
                  style={{ color: "var(--sp-text)" }}
                >
                  {currentTrack.title}
                </p>
                <p
                  className="text-xs truncate"
                  style={{ color: "var(--sp-text-secondary)" }}
                >
                  {currentTrack.artist || "Unknown Artist"}
                </p>
              </button>
              <button
                type="button"
                data-ocid="player.toggle"
                className="ml-1 flex-shrink-0 transition-all hover:scale-110 active:scale-95"
                onClick={() => onToggleLike(currentTrack.id)}
                aria-label={liked ? "Unlike" : "Like"}
                style={{
                  color: liked ? "var(--sp-green)" : "var(--sp-text-secondary)",
                }}
              >
                <Heart size={16} fill={liked ? "currentColor" : "none"} />
              </button>
              <button
                type="button"
                data-ocid="player.delete_button"
                className="flex-shrink-0 transition-all hover:scale-110 active:scale-95"
                onClick={() => onDeleteTrack(currentTrack.id)}
                aria-label="Delete track"
                style={{ color: "#ef4444" }}
              >
                <Trash2 size={16} />
              </button>
            </>
          ) : (
            <div
              className="w-14 h-14 rounded flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: "var(--sp-elevated)" }}
            >
              <svg
                role="img"
                aria-label="No track playing"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                style={{ color: "var(--sp-muted)" }}
              >
                <path d="M9 18V5l12-2v13" />
                <circle cx="6" cy="18" r="3" />
                <circle cx="18" cy="16" r="3" />
              </svg>
            </div>
          )}
        </div>

        {/* Center: controls + progress */}
        <div className="flex-1 flex flex-col items-center gap-1 px-4 max-w-xl mx-auto">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={toggleShuffle}
              className="transition-colors hover:scale-110 active:scale-95"
              style={{
                color: isShuffle
                  ? "var(--sp-green)"
                  : "var(--sp-text-secondary)",
              }}
              aria-label="Shuffle"
            >
              <Shuffle size={16} />
            </button>
            <button
              type="button"
              data-ocid="player.pagination_prev"
              onClick={prev}
              disabled={!currentTrack}
              className="transition-all hover:scale-110 active:scale-95 disabled:opacity-30"
              style={{ color: "var(--sp-text)" }}
              aria-label="Previous"
            >
              <SkipBack size={20} fill="currentColor" />
            </button>
            <button
              type="button"
              data-ocid="player.primary_button"
              onClick={togglePlay}
              disabled={!currentTrack}
              className="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-105 active:scale-95 disabled:opacity-30"
              style={{ backgroundColor: "var(--sp-text)", color: "#000" }}
              aria-label={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? (
                <Pause size={18} fill="currentColor" />
              ) : (
                <Play size={18} fill="currentColor" className="ml-0.5" />
              )}
            </button>
            <button
              type="button"
              data-ocid="player.pagination_next"
              onClick={next}
              disabled={!currentTrack}
              className="transition-all hover:scale-110 active:scale-95 disabled:opacity-30"
              style={{ color: "var(--sp-text)" }}
              aria-label="Next"
            >
              <SkipForward size={20} fill="currentColor" />
            </button>
            <button
              type="button"
              onClick={toggleRepeat}
              className="transition-colors hover:scale-110 active:scale-95 relative"
              style={{
                color:
                  repeatMode !== "off"
                    ? "var(--sp-green)"
                    : "var(--sp-text-secondary)",
              }}
              aria-label="Repeat"
            >
              {repeatMode === "one" ? (
                <Repeat1 size={16} />
              ) : (
                <Repeat size={16} />
              )}
              {repeatMode !== "off" && (
                <span
                  className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
                  style={{ backgroundColor: "var(--sp-green)" }}
                />
              )}
            </button>
          </div>

          <div className="w-full flex items-center gap-2">
            <span
              className="text-xs w-8 text-right"
              style={{ color: "var(--sp-text-secondary)" }}
            >
              {formatTime(currentTime)}
            </span>
            <input
              ref={seekRef}
              data-ocid="player.editor"
              type="range"
              min={0}
              max={100}
              value={progressPct}
              onChange={handleSeekChange}
              className="flex-1 h-1"
              style={
                { "--range-progress": `${progressPct}%` } as React.CSSProperties
              }
              aria-label="Seek"
            />
            <span
              className="text-xs w-8"
              style={{ color: "var(--sp-text-secondary)" }}
            >
              {formatTime(duration)}
            </span>
          </div>
        </div>

        {/* Right: volume */}
        <div className="w-48 flex items-center gap-2 justify-end flex-shrink-0">
          <button
            type="button"
            onClick={() => setVolume(volume > 0 ? 0 : 0.8)}
            className="transition-opacity hover:opacity-100 opacity-70"
            style={{ color: "var(--sp-text-secondary)" }}
            aria-label={volume === 0 ? "Unmute" : "Mute"}
          >
            {volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <input
            ref={volRef}
            type="range"
            min={0}
            max={100}
            value={volumePct}
            onChange={handleVolumeChange}
            className="w-24"
            style={
              { "--range-progress": `${volumePct}%` } as React.CSSProperties
            }
            aria-label="Volume"
          />
        </div>
      </footer>

      <NowPlayingOverlay
        isOpen={overlayOpen}
        onClose={() => setOverlayOpen(false)}
        isLiked={liked}
        onToggleLike={() => currentTrack && onToggleLike(currentTrack.id)}
        onDeleteTrack={() => {
          if (currentTrack) {
            onDeleteTrack(currentTrack.id);
            setOverlayOpen(false);
          }
        }}
      />
    </>
  );
}
