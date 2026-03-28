import { Toaster } from "@/components/ui/sonner";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob } from "./backend";
import { MainContent } from "./components/MainContent";
import { PlayerBar } from "./components/PlayerBar";
import { Sidebar } from "./components/Sidebar";
import { UploadModal } from "./components/UploadModal";
import { WelcomeScreen } from "./components/WelcomeScreen";
import { PlayerProvider } from "./context/PlayerContext";
import { useAlbums } from "./hooks/useAlbums";
import { useProfile } from "./hooks/useProfile";
import { useGetAllTracks } from "./hooks/useQueries";
import { useTracks } from "./hooks/useTracks";
import type { LocalTrack } from "./types/music";

type View = "home" | "search" | "library" | "settings" | "album";

function AppInner() {
  const [view, setView] = useState<View>("home");
  const [currentAlbumId, setCurrentAlbumId] = useState<string | undefined>();
  const [searchQuery, setSearchQuery] = useState("");
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    tracks,
    addTrack,
    updateTrack,
    deleteTrack,
    toggleLike,
    isLiked,
    liked,
  } = useTracks();
  const {
    albums,
    createAlbum,
    deleteAlbum,
    addTrackToAlbum,
    removeTrackFromAlbum,
  } = useAlbums();
  const { nickname, profilePic, saveNickname, saveProfilePic, signOut } =
    useProfile();
  const { data: backendTracks = [] } = useGetAllTracks();

  // Merge backend + local tracks (local takes precedence)
  const allTracks = [
    ...tracks,
    ...backendTracks.filter((bt) => !tracks.find((lt) => lt.id === bt.id)),
  ];

  const handleViewChange = (v: View, albumId?: string) => {
    setView(v);
    if (v !== "search") setSearchQuery("");
    if (v === "album" && albumId) setCurrentAlbumId(albumId);
  };

  const handleUploadClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setPendingFile(file);
      e.target.value = "";
    },
    [],
  );

  const handleUploadConfirm = useCallback(
    async (title: string, artist: string) => {
      if (!pendingFile) return;
      const file = pendingFile;
      setPendingFile(null);

      const localUrl = URL.createObjectURL(file);
      const trackId = `local-${Date.now()}-${Math.random().toString(36).slice(2)}`;

      const newTrack: LocalTrack = {
        id: trackId,
        title,
        artist: artist || "Unknown Artist",
        album: "My Music",
        genre: "Unknown",
        duration: 0,
        audioUrl: localUrl,
        albumArtUrl: "/assets/generated/album-art-default.dim_300x300.jpg",
        isLocal: true,
        uploadProgress: 0,
      };

      addTrack(newTrack);
      toast.success(`Added "${title}" to your library`);

      // Background upload
      try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const blob = ExternalBlob.fromBytes(bytes).withUploadProgress((pct) => {
          updateTrack(trackId, { uploadProgress: Math.round(pct) });
        });
        const uploadedUrl = blob.getDirectURL();
        updateTrack(trackId, { audioUrl: uploadedUrl, uploadProgress: 100 });
      } catch {
        updateTrack(trackId, { uploadProgress: 100 });
      }
    },
    [pendingFile, addTrack, updateTrack],
  );

  const handleSignOut = () => {
    signOut();
    window.location.reload();
  };

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{ backgroundColor: "var(--sp-bg)" }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={handleFileChange}
      />

      <Sidebar
        onUploadClick={handleUploadClick}
        view={view}
        onViewChange={handleViewChange}
        localTracks={allTracks}
        albums={albums}
        onCreateAlbum={createAlbum}
        currentAlbumId={currentAlbumId}
        profilePic={profilePic}
        nickname={nickname}
      />

      <MainContent
        tracks={tracks}
        view={view}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          setView("search");
        }}
        nickname={nickname}
        isLiked={isLiked}
        onToggleLike={toggleLike}
        onDeleteTrack={deleteTrack}
        onRenameTrack={(id, title) => updateTrack(id, { title })}
        albums={albums}
        currentAlbumId={currentAlbumId}
        onAddTrackToAlbum={addTrackToAlbum}
        onRemoveTrackFromAlbum={removeTrackFromAlbum}
        onDeleteAlbum={(id) => {
          deleteAlbum(id);
          setView("home");
        }}
        profilePic={profilePic}
        onSaveNickname={saveNickname}
        onSaveProfilePic={saveProfilePic}
        onSignOut={handleSignOut}
        liked={liked}
      />

      <PlayerBar
        isLiked={isLiked}
        onToggleLike={toggleLike}
        onDeleteTrack={deleteTrack}
      />

      <UploadModal
        file={pendingFile}
        onConfirm={handleUploadConfirm}
        onCancel={() => setPendingFile(null)}
      />

      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "var(--sp-elevated)",
            color: "var(--sp-text)",
            border: "1px solid var(--sp-panel)",
          },
        }}
      />
    </div>
  );
}

export default function App() {
  const [nickname, setNickname] = useState<string | null>(() =>
    localStorage.getItem("spotify_nickname"),
  );

  const handleWelcomeComplete = (name: string, profilePic?: string) => {
    if (profilePic) {
      localStorage.setItem("spotify_profile_pic", profilePic);
    }
    setNickname(name);
  };

  if (!nickname) {
    return <WelcomeScreen onComplete={handleWelcomeComplete} />;
  }

  return (
    <PlayerProvider>
      <AppInner />
    </PlayerProvider>
  );
}
