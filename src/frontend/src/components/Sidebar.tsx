import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Disc3, ListMusic, Plus, Settings } from "lucide-react";
import { useState } from "react";
import { usePlayer } from "../context/PlayerContext";
import type { Album, LocalTrack } from "../types/music";
import { SpotifyLogo } from "./SpotifyLogo";

type View = "home" | "search" | "library" | "settings" | "album";

interface SidebarProps {
  onUploadClick: () => void;
  view: View;
  onViewChange: (v: View, albumId?: string) => void;
  localTracks: LocalTrack[];
  albums: Album[];
  onCreateAlbum: (name: string) => void;
  currentAlbumId?: string;
  profilePic?: string;
  nickname?: string;
}

export function Sidebar({
  onUploadClick,
  view,
  onViewChange,
  localTracks,
  albums,
  onCreateAlbum,
  currentAlbumId,
  profilePic,
  nickname,
}: SidebarProps) {
  const { playTrack, currentTrack } = usePlayer();
  const [newAlbumName, setNewAlbumName] = useState("");
  const [showAlbumInput, setShowAlbumInput] = useState(false);

  const handleCreateAlbum = () => {
    const name = newAlbumName.trim();
    if (name) {
      onCreateAlbum(name);
      setNewAlbumName("");
      setShowAlbumInput(false);
    }
  };

  return (
    <aside
      className="flex flex-col w-60 min-w-[220px] max-w-[260px] h-full"
      style={{ backgroundColor: "var(--sp-bg)" }}
    >
      {/* Logo */}
      <div className="px-5 pt-6 pb-4 flex items-center gap-2.5">
        <SpotifyLogo size={32} />
        <span
          className="font-bold text-lg tracking-tight"
          style={{ color: "var(--sp-text)" }}
        >
          Spotify
        </span>
      </div>

      {/* Nav: Home, Search, Library as icon buttons */}
      <nav className="px-3 mb-2 flex gap-1">
        {(["home", "search", "library"] as const).map((id) => {
          const labels: Record<string, string> = {
            home: "Home",
            search: "Search",
            library: "Library",
          };
          const icons: Record<string, string> = {
            home: "🏠",
            search: "🔍",
            library: "🎵",
          };
          return (
            <button
              type="button"
              key={id}
              data-ocid={`nav.${id}.link`}
              onClick={() => onViewChange(id)}
              className="flex-1 flex flex-col items-center gap-0.5 px-1 py-2 rounded-md text-xs font-semibold transition-colors"
              style={{
                color:
                  view === id ? "var(--sp-green)" : "var(--sp-text-secondary)",
                backgroundColor:
                  view === id ? "var(--sp-elevated)" : "transparent",
              }}
            >
              <span className="text-base">{icons[id]}</span>
              <span>{labels[id]}</span>
            </button>
          );
        })}
      </nav>

      {/* Library Panel */}
      <div
        className="flex-1 rounded-lg mx-2 mb-2 flex flex-col overflow-hidden"
        style={{ backgroundColor: "var(--sp-panel)" }}
      >
        <div className="flex items-center justify-between px-4 py-3">
          <div
            className="flex items-center gap-2"
            style={{ color: "var(--sp-text-secondary)" }}
          >
            <ListMusic size={17} />
            <span className="text-sm font-semibold">Your Library</span>
          </div>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  data-ocid="library.upload_button"
                  onClick={onUploadClick}
                  className="w-6 h-6 rounded-full flex items-center justify-center transition-all hover:scale-110 active:scale-95"
                  style={{ backgroundColor: "var(--sp-green)", color: "#000" }}
                  aria-label="Add music"
                >
                  <Plus size={14} strokeWidth={2.5} />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" className="text-xs">
                Add music from your files
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        <ScrollArea className="flex-1">
          <div className="px-2 pb-2 space-y-0.5">
            {/* Tracks */}
            {localTracks.map((track, i) => (
              <button
                type="button"
                key={track.id}
                data-ocid={`library.item.${i + 1}`}
                onClick={() => playTrack(track, localTracks)}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-left transition-colors group"
                style={{
                  backgroundColor:
                    currentTrack?.id === track.id
                      ? "var(--sp-elevated)"
                      : "transparent",
                }}
              >
                <div className="w-8 h-8 rounded flex-shrink-0 overflow-hidden">
                  <img
                    src={
                      track.albumArtUrl ||
                      "/assets/generated/album-art-default.dim_300x300.jpg"
                    }
                    alt={track.album}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        "/assets/generated/album-art-default.dim_300x300.jpg";
                    }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    className="text-xs font-medium truncate"
                    style={{
                      color:
                        currentTrack?.id === track.id
                          ? "var(--sp-green)"
                          : "var(--sp-text)",
                    }}
                  >
                    {track.title}
                  </p>
                  <p
                    className="text-xs truncate"
                    style={{ color: "var(--sp-text-secondary)" }}
                  >
                    {track.artist || "Unknown Artist"}
                  </p>
                </div>
                {typeof track.uploadProgress === "number" &&
                  track.uploadProgress < 100 && (
                    <span
                      className="text-xs"
                      style={{ color: "var(--sp-green)" }}
                    >
                      {track.uploadProgress}%
                    </span>
                  )}
              </button>
            ))}

            {/* Albums section */}
            <div className="pt-3 pb-1">
              <div className="flex items-center justify-between px-3 mb-1">
                <div
                  className="flex items-center gap-1.5"
                  style={{ color: "var(--sp-text-secondary)" }}
                >
                  <Disc3 size={14} />
                  <span className="text-xs font-semibold uppercase tracking-wide">
                    Albums
                  </span>
                </div>
                <button
                  type="button"
                  data-ocid="albums.open_modal_button"
                  onClick={() => setShowAlbumInput((s) => !s)}
                  className="w-5 h-5 rounded-full flex items-center justify-center transition-all hover:scale-110"
                  style={{
                    backgroundColor: "var(--sp-elevated)",
                    color: "var(--sp-text-secondary)",
                  }}
                  aria-label="Create album"
                >
                  <Plus size={11} />
                </button>
              </div>

              {showAlbumInput && (
                <div className="px-3 pb-2 flex gap-1">
                  <input
                    data-ocid="albums.input"
                    value={newAlbumName}
                    onChange={(e) => setNewAlbumName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleCreateAlbum();
                      if (e.key === "Escape") setShowAlbumInput(false);
                    }}
                    placeholder="Album name"
                    className="flex-1 rounded px-2 py-1 text-xs outline-none"
                    style={{
                      backgroundColor: "var(--sp-elevated)",
                      color: "var(--sp-text)",
                      border: "1px solid var(--sp-muted)",
                    }}
                  />
                  <button
                    type="button"
                    data-ocid="albums.submit_button"
                    onClick={handleCreateAlbum}
                    className="rounded px-2 text-xs font-semibold transition-colors"
                    style={{
                      backgroundColor: "var(--sp-green)",
                      color: "#000",
                    }}
                  >
                    Add
                  </button>
                </div>
              )}

              {albums.map((album, i) => (
                <button
                  type="button"
                  key={album.id}
                  data-ocid={`albums.item.${i + 1}`}
                  onClick={() => onViewChange("album", album.id)}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-left transition-colors"
                  style={{
                    backgroundColor:
                      view === "album" && currentAlbumId === album.id
                        ? "var(--sp-elevated)"
                        : "transparent",
                  }}
                >
                  <div
                    className="w-8 h-8 rounded flex-shrink-0 flex items-center justify-center"
                    style={{ backgroundColor: "var(--sp-elevated)" }}
                  >
                    <ListMusic size={12} style={{ color: "var(--sp-green)" }} />
                  </div>
                  <div className="min-w-0">
                    <p
                      className="text-xs font-medium truncate"
                      style={{ color: "var(--sp-text)" }}
                    >
                      {album.name}
                    </p>
                    <p
                      className="text-xs"
                      style={{ color: "var(--sp-text-secondary)" }}
                    >
                      {album.trackIds.length} song
                      {album.trackIds.length !== 1 ? "s" : ""}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            {localTracks.length === 0 && (
              <div
                data-ocid="library.empty_state"
                className="px-3 py-4 text-center"
              >
                <p
                  className="text-xs"
                  style={{ color: "var(--sp-text-secondary)" }}
                >
                  Add songs using the + button
                </p>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Profile + Settings at bottom */}
      <div className="px-3 pb-4 space-y-1">
        {/* Profile preview */}
        <button
          type="button"
          data-ocid="nav.settings.link"
          onClick={() => onViewChange("settings")}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors group"
          style={{
            backgroundColor:
              view === "settings" ? "var(--sp-elevated)" : "transparent",
          }}
        >
          <div
            className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center"
            style={{ backgroundColor: "var(--sp-elevated)" }}
          >
            {profilePic ? (
              <img
                src={profilePic}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-sm">👤</span>
            )}
          </div>
          <div className="flex-1 min-w-0 text-left">
            <p
              className="text-xs font-semibold truncate"
              style={{ color: "var(--sp-text)" }}
            >
              {nickname || "My Profile"}
            </p>
            <p
              className="text-xs"
              style={{ color: "var(--sp-text-secondary)" }}
            >
              Settings
            </p>
          </div>
          <Settings size={15} style={{ color: "var(--sp-text-secondary)" }} />
        </button>
      </div>
    </aside>
  );
}
