import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Clock,
  Disc3,
  Heart,
  Pencil,
  Play,
  Plus,
  Search,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { usePlayer } from "../context/PlayerContext";
import type { Album, LocalTrack } from "../types/music";

type View = "home" | "search" | "library" | "settings" | "album";

interface MainContentProps {
  tracks: LocalTrack[];
  view: View;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  nickname: string;
  isLiked: (id: string) => boolean;
  onToggleLike: (id: string) => void;
  onDeleteTrack: (id: string) => void;
  onRenameTrack: (id: string, title: string) => void;
  albums: Album[];
  currentAlbumId?: string;
  onAddTrackToAlbum: (albumId: string, trackId: string) => void;
  onRemoveTrackFromAlbum: (albumId: string, trackId: string) => void;
  onDeleteAlbum: (id: string) => void;
  profilePic: string;
  onSaveNickname: (name: string) => void;
  onSaveProfilePic: (dataUrl: string) => void;
  onSignOut: () => void;
  liked: Set<string>;
}

function formatDuration(secs: number): string {
  if (!secs || Number.isNaN(secs)) return "—";
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

export function MainContent({
  tracks,
  view,
  searchQuery,
  onSearchChange,
  nickname,
  isLiked,
  onToggleLike,
  onDeleteTrack,
  onRenameTrack,
  albums,
  currentAlbumId,
  onAddTrackToAlbum,
  onRemoveTrackFromAlbum,
  onDeleteAlbum,
  profilePic,
  onSaveNickname,
  onSaveProfilePic,
  onSignOut,
  liked,
}: MainContentProps) {
  const { playTrack, currentTrack, isPlaying, togglePlay } = usePlayer();
  const profilePicInputRef = useRef<HTMLInputElement>(null);
  const [editingNickname, setEditingNickname] = useState(nickname);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [addToAlbumTrackId, setAddToAlbumTrackId] = useState<string | null>(
    null,
  );

  const allTracks = tracks;

  const filtered = searchQuery
    ? allTracks.filter(
        (t) =>
          t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.album.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : allTracks;

  const handlePlay = (track: LocalTrack, queue: LocalTrack[]) => {
    if (!track.audioUrl) return;
    if (currentTrack?.id === track.id) {
      togglePlay();
    } else {
      playTrack(
        track,
        queue.filter((t) => !!t.audioUrl),
      );
    }
  };

  const handleProfilePicChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onSaveProfilePic(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const currentAlbum = albums.find((a) => a.id === currentAlbumId);
  const albumTracks = currentAlbum
    ? currentAlbum.trackIds
        .map((id) => allTracks.find((t) => t.id === id))
        .filter(Boolean as unknown as <T>(x: T | undefined) => x is T)
    : [];

  const likedTracks = allTracks.filter((t) => liked.has(t.id));

  // ----------- TRACK TABLE (reusable) -----------
  const TrackRow = ({
    track,
    index,
    queue,
    showDelete = false,
    showLike = true,
    onDelete,
    showAddToAlbum = false,
  }: {
    track: LocalTrack;
    index: number;
    queue: LocalTrack[];
    showDelete?: boolean;
    showLike?: boolean;
    onDelete?: () => void;
    showAddToAlbum?: boolean;
  }) => {
    const isActive = currentTrack?.id === track.id;
    const hasAudio = !!track.audioUrl;
    const liked2 = isLiked(track.id);
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: index * 0.02 }}
        data-ocid={`tracks.item.${index + 1}`}
        className="group grid gap-4 px-4 py-2 rounded-md transition-colors"
        style={{
          gridTemplateColumns: "2rem 1fr auto auto",
          backgroundColor: isActive ? "var(--sp-elevated)" : "transparent",
          opacity: hasAudio ? 1 : 0.55,
          cursor: hasAudio ? "pointer" : "default",
        }}
        onClick={() => handlePlay(track, queue)}
      >
        <div className="flex items-center justify-center">
          {isActive && isPlaying ? (
            <span
              className="text-xs animate-pulse-green"
              style={{ color: "var(--sp-green)" }}
            >
              ♫
            </span>
          ) : (
            <>
              <span
                className="text-sm group-hover:hidden"
                style={{ color: "var(--sp-text-secondary)" }}
              >
                {index + 1}
              </span>
              <Play
                size={13}
                className="hidden group-hover:block"
                fill="white"
                color="white"
              />
            </>
          )}
        </div>
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={
              track.albumArtUrl ||
              "/assets/generated/album-art-default.dim_300x300.jpg"
            }
            alt={track.album}
            className="w-9 h-9 rounded object-cover flex-shrink-0"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                "/assets/generated/album-art-default.dim_300x300.jpg";
            }}
          />
          <div className="min-w-0">
            {renamingId === track.id ? (
              <input
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                onBlur={() => {
                  if (renameValue.trim())
                    onRenameTrack(track.id, renameValue.trim());
                  setRenamingId(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    if (renameValue.trim())
                      onRenameTrack(track.id, renameValue.trim());
                    setRenamingId(null);
                  }
                  if (e.key === "Escape") setRenamingId(null);
                }}
                className="text-sm font-medium rounded px-1 outline-none w-full"
                style={{
                  backgroundColor: "var(--sp-elevated)",
                  color: "var(--sp-text)",
                  border: "1px solid var(--sp-green)",
                }}
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <p
                className="text-sm font-medium truncate"
                style={{
                  color: isActive ? "var(--sp-green)" : "var(--sp-text)",
                }}
              >
                {track.title}
              </p>
            )}
            <p
              className="text-xs truncate"
              style={{ color: "var(--sp-text-secondary)" }}
            >
              {track.artist || "Unknown Artist"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className="text-sm"
            style={{ color: "var(--sp-text-secondary)" }}
          >
            {formatDuration(track.duration)}
          </span>
          {showLike && (
            <button
              type="button"
              data-ocid={`tracks.toggle.${index + 1}`}
              onClick={(e) => {
                e.stopPropagation();
                onToggleLike(track.id);
              }}
              className="opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110"
              style={{
                color: liked2 ? "var(--sp-green)" : "var(--sp-text-secondary)",
              }}
              aria-label={liked2 ? "Unlike" : "Like"}
            >
              <Heart size={14} fill={liked2 ? "currentColor" : "none"} />
            </button>
          )}
          {track.isLocal && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setRenamingId(track.id);
                setRenameValue(track.title);
              }}
              className="opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ color: "var(--sp-text-secondary)" }}
              aria-label="Rename"
            >
              <Pencil size={13} />
            </button>
          )}
          {showAddToAlbum && albums.length > 0 && (
            <div className="relative">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setAddToAlbumTrackId(
                    addToAlbumTrackId === track.id ? null : track.id,
                  );
                }}
                className="opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ color: "var(--sp-text-secondary)" }}
                aria-label="Add to album"
              >
                <Plus size={13} />
              </button>
              {addToAlbumTrackId === track.id && (
                <div
                  className="absolute right-0 bottom-6 rounded-md shadow-lg z-10 py-1 min-w-32"
                  style={{ backgroundColor: "var(--sp-elevated)" }}
                >
                  {albums.map((album) => (
                    <button
                      type="button"
                      key={album.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddTrackToAlbum(album.id, track.id);
                        setAddToAlbumTrackId(null);
                      }}
                      className="w-full text-left px-3 py-1.5 text-xs transition-colors hover:bg-white/10"
                      style={{ color: "var(--sp-text)" }}
                    >
                      {album.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          {showDelete && (
            <button
              type="button"
              data-ocid={`tracks.delete_button.${index + 1}`}
              onClick={(e) => {
                e.stopPropagation();
                onDelete?.();
              }}
              className="opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110"
              style={{ color: "#ef4444" }}
              aria-label="Delete track"
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
        <div />
      </motion.div>
    );
  };

  // ----------- VIEWS -----------
  const renderHome = () => (
    <>
      <div
        className="px-6 pt-8 pb-6"
        style={{
          background:
            "linear-gradient(180deg, rgba(29,185,84,0.22) 0%, var(--sp-surface) 100%)",
        }}
      >
        <h1
          className="text-3xl font-bold mb-1"
          style={{ color: "var(--sp-text)" }}
        >
          {getGreeting()}
          {nickname ? `, ${nickname}` : ""}!
        </h1>
        <p className="text-sm" style={{ color: "var(--sp-text-secondary)" }}>
          Here's what's in your collection
        </p>
      </div>
      <section className="px-6 mb-8">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp size={16} style={{ color: "var(--sp-green)" }} />
          <h2
            className="text-base font-bold"
            style={{ color: "var(--sp-text)" }}
          >
            Featured
          </h2>
        </div>
        {allTracks.length === 0 ? (
          <div
            className="py-8 text-center rounded-lg"
            style={{ backgroundColor: "var(--sp-elevated)" }}
          >
            <p
              className="text-sm"
              style={{ color: "var(--sp-text-secondary)" }}
            >
              Upload music using the + button to see it here
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {allTracks.slice(0, 6).map((track, i) => (
              <motion.button
                type="button"
                key={track.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                data-ocid={`featured.item.${i + 1}`}
                onClick={() => handlePlay(track, allTracks)}
                className="flex items-center gap-3 rounded-md overflow-hidden cursor-pointer transition-colors group text-left w-full"
                style={{ backgroundColor: "var(--sp-elevated)" }}
              >
                <img
                  src={
                    track.albumArtUrl ||
                    "/assets/generated/album-art-default.dim_300x300.jpg"
                  }
                  alt={track.album}
                  className="w-14 h-14 object-cover flex-shrink-0"
                />
                <span
                  className="text-sm font-bold flex-1 pr-2 truncate"
                  style={{ color: "var(--sp-text)" }}
                >
                  {track.title}
                </span>
                <div
                  className="mr-3 w-8 h-8 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-sp"
                  style={{ backgroundColor: "var(--sp-green)" }}
                >
                  <Play size={14} fill="#000" color="#000" />
                </div>
              </motion.button>
            ))}
          </div>
        )}
      </section>
      <section className="px-6">
        <div className="flex items-center gap-2 mb-4">
          <Disc3 size={16} style={{ color: "var(--sp-green)" }} />
          <h2
            className="text-base font-bold"
            style={{ color: "var(--sp-text)" }}
          >
            All Tracks
          </h2>
        </div>
        <TrackHeader />
        {allTracks.length === 0 ? (
          <div data-ocid="tracks.empty_state" className="py-16 text-center">
            <p
              className="text-sm"
              style={{ color: "var(--sp-text-secondary)" }}
            >
              No tracks yet — press + to upload your music!
            </p>
          </div>
        ) : (
          allTracks.map((track, i) => (
            <TrackRow
              key={track.id}
              track={track}
              index={i}
              queue={allTracks}
              showDelete
              onDelete={() => onDeleteTrack(track.id)}
              showAddToAlbum
            />
          ))
        )}
      </section>
    </>
  );

  const renderSearch = () => (
    <>
      <div
        className="px-6 pt-8 pb-6"
        style={{
          background:
            "linear-gradient(180deg, rgba(29,185,84,0.22) 0%, var(--sp-surface) 100%)",
        }}
      >
        <div className="relative max-w-sm">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: "var(--sp-text-secondary)" }}
          />
          <input
            data-ocid="search.search_input"
            type="search"
            placeholder="Search songs, artists, albums..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-full text-sm outline-none"
            style={{
              backgroundColor: "var(--sp-elevated)",
              color: "var(--sp-text)",
              border: "1px solid var(--sp-elevated)",
            }}
          />
        </div>
      </div>
      <section className="px-6">
        <div className="flex items-center gap-2 mb-4">
          <Disc3 size={16} style={{ color: "var(--sp-green)" }} />
          <h2
            className="text-base font-bold"
            style={{ color: "var(--sp-text)" }}
          >
            {searchQuery ? `Results for "${searchQuery}"` : "All Tracks"}
          </h2>
        </div>
        <TrackHeader />
        {filtered.length === 0 ? (
          <div data-ocid="tracks.empty_state" className="py-16 text-center">
            <p
              className="text-sm"
              style={{ color: "var(--sp-text-secondary)" }}
            >
              No tracks found
            </p>
          </div>
        ) : (
          filtered.map((track, i) => (
            <TrackRow
              key={track.id}
              track={track}
              index={i}
              queue={filtered}
              showDelete
              onDelete={() => onDeleteTrack(track.id)}
              showAddToAlbum
            />
          ))
        )}
      </section>
    </>
  );

  const renderLibrary = () => (
    <>
      <div
        className="px-6 pt-8 pb-6"
        style={{
          background:
            "linear-gradient(180deg, rgba(29,185,84,0.22) 0%, var(--sp-surface) 100%)",
        }}
      >
        <h1
          className="text-3xl font-bold mb-1"
          style={{ color: "var(--sp-text)" }}
        >
          Your Library
        </h1>
        <p className="text-sm" style={{ color: "var(--sp-text-secondary)" }}>
          All your music in one place
        </p>
      </div>
      <section className="px-6">
        <TrackHeader />
        {allTracks.length === 0 ? (
          <div data-ocid="library.empty_state" className="py-16 text-center">
            <p
              className="text-sm"
              style={{ color: "var(--sp-text-secondary)" }}
            >
              No tracks yet — upload some music!
            </p>
          </div>
        ) : (
          allTracks.map((track, i) => (
            <TrackRow
              key={track.id}
              track={track}
              index={i}
              queue={allTracks}
              showDelete
              onDelete={() => onDeleteTrack(track.id)}
              showAddToAlbum
            />
          ))
        )}
      </section>
    </>
  );

  const renderAlbum = () => {
    if (!currentAlbum) return null;
    return (
      <>
        <div
          className="px-6 pt-8 pb-6"
          style={{
            background:
              "linear-gradient(180deg, rgba(29,185,84,0.18) 0%, var(--sp-surface) 100%)",
          }}
        >
          <div className="flex items-end gap-6">
            <div
              className="w-28 h-28 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sp"
              style={{ backgroundColor: "var(--sp-elevated)" }}
            >
              <Disc3 size={40} style={{ color: "var(--sp-green)" }} />
            </div>
            <div className="min-w-0">
              <p
                className="text-xs uppercase tracking-widest mb-1"
                style={{ color: "var(--sp-text-secondary)" }}
              >
                Album
              </p>
              <h1
                className="text-3xl font-bold truncate"
                style={{ color: "var(--sp-text)" }}
              >
                {currentAlbum.name}
              </h1>
              <p
                className="text-sm mt-1"
                style={{ color: "var(--sp-text-secondary)" }}
              >
                {albumTracks.length} song{albumTracks.length !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
          <div className="flex gap-3 mt-6">
            <button
              type="button"
              data-ocid="album.primary_button"
              onClick={() => {
                if (albumTracks.length > 0)
                  playTrack(albumTracks[0], albumTracks);
              }}
              className="w-12 h-12 rounded-full flex items-center justify-center transition-all hover:scale-105 shadow-sp"
              style={{ backgroundColor: "var(--sp-green)" }}
              disabled={albumTracks.length === 0}
            >
              <Play size={22} fill="#000" color="#000" />
            </button>
            <button
              type="button"
              data-ocid="album.delete_button"
              onClick={() => onDeleteAlbum(currentAlbum.id)}
              className="px-4 py-2 rounded-full text-sm font-semibold border transition-colors hover:bg-white/10"
              style={{
                borderColor: "var(--sp-muted)",
                color: "var(--sp-text-secondary)",
              }}
            >
              Delete Album
            </button>
          </div>
        </div>
        <section className="px-6">
          <TrackHeader />
          {albumTracks.length === 0 ? (
            <div data-ocid="album.empty_state" className="py-12 text-center">
              <p
                className="text-sm"
                style={{ color: "var(--sp-text-secondary)" }}
              >
                No tracks in this album yet.
              </p>
              <p
                className="text-xs mt-1"
                style={{ color: "var(--sp-text-secondary)" }}
              >
                Add tracks from the library using the + icon.
              </p>
            </div>
          ) : (
            albumTracks.map((track, i) => (
              <TrackRow
                key={track.id}
                track={track}
                index={i}
                queue={albumTracks}
                showDelete
                onDelete={() =>
                  onRemoveTrackFromAlbum(currentAlbum.id, track.id)
                }
              />
            ))
          )}
        </section>
      </>
    );
  };

  const renderSettings = () => (
    <>
      <div
        className="px-6 pt-8 pb-6"
        style={{
          background:
            "linear-gradient(180deg, rgba(29,185,84,0.15) 0%, var(--sp-surface) 100%)",
        }}
      >
        <h1 className="text-3xl font-bold" style={{ color: "var(--sp-text)" }}>
          Settings
        </h1>
      </div>
      <div className="px-6 pb-12 space-y-10">
        {/* Profile */}
        <section data-ocid="settings.section">
          <h2
            className="text-base font-bold mb-4"
            style={{ color: "var(--sp-text)" }}
          >
            Profile
          </h2>
          <div className="flex items-center gap-6 mb-4">
            <button
              type="button"
              data-ocid="settings.upload_button"
              onClick={() => profilePicInputRef.current?.click()}
              className="relative w-20 h-20 rounded-full overflow-hidden flex-shrink-0 group transition-all hover:ring-2"
              style={{
                backgroundColor: "var(--sp-elevated)",
              }}
              aria-label="Change profile picture"
            >
              {profilePic ? (
                <img
                  src={profilePic}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span
                    className="text-3xl"
                    style={{ color: "var(--sp-text-secondary)" }}
                  >
                    👤
                  </span>
                </div>
              )}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <span className="text-xs font-semibold text-white">Change</span>
              </div>
            </button>
            <input
              ref={profilePicInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleProfilePicChange}
            />
            <div className="flex flex-col gap-2 flex-1">
              <label
                htmlFor="settings-nickname"
                className="text-xs"
                style={{ color: "var(--sp-text-secondary)" }}
              >
                Nickname
              </label>
              <div className="flex gap-2">
                <input
                  id="settings-nickname"
                  data-ocid="settings.input"
                  value={editingNickname}
                  onChange={(e) => setEditingNickname(e.target.value)}
                  className="flex-1 rounded px-3 py-2 text-sm outline-none"
                  style={{
                    backgroundColor: "var(--sp-elevated)",
                    color: "var(--sp-text)",
                    border: "1px solid var(--sp-muted)",
                  }}
                />
                <button
                  type="button"
                  data-ocid="settings.save_button"
                  onClick={() => onSaveNickname(editingNickname.trim())}
                  className="px-4 rounded text-sm font-semibold transition-colors"
                  style={{ backgroundColor: "var(--sp-green)", color: "#000" }}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Liked Songs */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Heart
              size={16}
              fill="var(--sp-green)"
              style={{ color: "var(--sp-green)" }}
            />
            <h2
              className="text-base font-bold"
              style={{ color: "var(--sp-text)" }}
            >
              Liked Songs
            </h2>
            <span
              className="text-sm"
              style={{ color: "var(--sp-text-secondary)" }}
            >
              ({likedTracks.length})
            </span>
          </div>
          {likedTracks.length === 0 ? (
            <p
              className="text-sm"
              style={{ color: "var(--sp-text-secondary)" }}
            >
              You haven't liked any songs yet.
            </p>
          ) : (
            <div className="space-y-0.5">
              {likedTracks.map((track, i) => (
                <div
                  key={track.id}
                  className="flex items-center gap-3 px-4 py-2 rounded-md group transition-colors"
                  style={{ backgroundColor: "transparent" }}
                >
                  <img
                    src={
                      track.albumArtUrl ||
                      "/assets/generated/album-art-default.dim_300x300.jpg"
                    }
                    alt={track.album}
                    className="w-9 h-9 rounded object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <p
                      className="text-sm font-medium truncate"
                      style={{ color: "var(--sp-text)" }}
                    >
                      {track.title}
                    </p>
                    <p
                      className="text-xs"
                      style={{ color: "var(--sp-text-secondary)" }}
                    >
                      {track.artist}
                    </p>
                  </div>
                  <button
                    type="button"
                    data-ocid={`liked.toggle.${i + 1}`}
                    onClick={() => onToggleLike(track.id)}
                    className="transition-all hover:scale-110"
                    style={{ color: "var(--sp-green)" }}
                    aria-label="Unlike"
                  >
                    <Heart size={16} fill="currentColor" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      !!track.audioUrl &&
                      playTrack(
                        track,
                        likedTracks.filter((t) => !!t.audioUrl),
                      )
                    }
                    disabled={!track.audioUrl}
                    className="disabled:opacity-30 transition-all hover:scale-110"
                    style={{ color: "var(--sp-text-secondary)" }}
                    aria-label="Play"
                  >
                    <Play size={14} fill="currentColor" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* My Tracks */}
        <section>
          <h2
            className="text-base font-bold mb-4"
            style={{ color: "var(--sp-text)" }}
          >
            My Tracks
          </h2>
          {tracks.length === 0 ? (
            <p
              className="text-sm"
              style={{ color: "var(--sp-text-secondary)" }}
            >
              No uploaded tracks yet.
            </p>
          ) : (
            <div className="space-y-0.5">
              {tracks.map((track, i) => (
                <div
                  key={track.id}
                  data-ocid={`mytracks.item.${i + 1}`}
                  className="flex items-center gap-3 px-4 py-2 rounded-md group transition-colors"
                  style={{ backgroundColor: "transparent" }}
                >
                  <img
                    src={
                      track.albumArtUrl ||
                      "/assets/generated/album-art-default.dim_300x300.jpg"
                    }
                    alt={track.album}
                    className="w-9 h-9 rounded object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    {renamingId === `settings-${track.id}` ? (
                      <input
                        value={renameValue}
                        onChange={(e) => setRenameValue(e.target.value)}
                        onBlur={() => {
                          if (renameValue.trim())
                            onRenameTrack(track.id, renameValue.trim());
                          setRenamingId(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            if (renameValue.trim())
                              onRenameTrack(track.id, renameValue.trim());
                            setRenamingId(null);
                          }
                          if (e.key === "Escape") setRenamingId(null);
                        }}
                        className="text-sm font-medium rounded px-1 outline-none w-full"
                        style={{
                          backgroundColor: "var(--sp-elevated)",
                          color: "var(--sp-text)",
                          border: "1px solid var(--sp-green)",
                        }}
                      />
                    ) : (
                      <p
                        className="text-sm font-medium truncate"
                        style={{ color: "var(--sp-text)" }}
                      >
                        {track.title}
                      </p>
                    )}
                    <p
                      className="text-xs"
                      style={{ color: "var(--sp-text-secondary)" }}
                    >
                      {track.artist || "Unknown Artist"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setRenamingId(`settings-${track.id}`);
                      setRenameValue(track.title);
                    }}
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ color: "var(--sp-text-secondary)" }}
                    aria-label="Rename"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    data-ocid={`mytracks.delete_button.${i + 1}`}
                    onClick={() => onDeleteTrack(track.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110"
                    style={{ color: "#ef4444" }}
                    aria-label="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Account */}
        <section>
          <h2
            className="text-base font-bold mb-4"
            style={{ color: "var(--sp-text)" }}
          >
            Account
          </h2>
          <button
            type="button"
            data-ocid="settings.delete_button"
            onClick={onSignOut}
            className="px-6 py-2.5 rounded-full text-sm font-semibold border transition-colors hover:bg-white/10"
            style={{
              borderColor: "var(--sp-muted)",
              color: "var(--sp-text-secondary)",
            }}
          >
            Sign out
          </button>
        </section>
      </div>
    </>
  );

  return (
    <main
      className="flex-1 flex flex-col overflow-hidden"
      style={{ backgroundColor: "var(--sp-surface)" }}
    >
      <ScrollArea className="flex-1">
        <div className="pb-28">
          {view === "home" && renderHome()}
          {view === "search" && renderSearch()}
          {view === "library" && renderLibrary()}
          {view === "album" && renderAlbum()}
          {view === "settings" && renderSettings()}
        </div>
      </ScrollArea>
    </main>
  );
}

function TrackHeader() {
  return (
    <div
      className="grid gap-4 px-4 pb-2 mb-1 text-xs font-semibold uppercase tracking-wider border-b"
      style={{
        gridTemplateColumns: "2rem 1fr auto auto",
        color: "var(--sp-muted)",
        borderColor: "var(--sp-elevated)",
      }}
    >
      <span>#</span>
      <span>Title</span>
      <span className="flex items-center gap-1">
        <Clock size={13} /> Time
      </span>
      <span />
    </div>
  );
}
