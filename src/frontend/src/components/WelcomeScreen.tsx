import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { SpotifyLogo } from "./SpotifyLogo";

interface WelcomeScreenProps {
  onComplete: (nickname: string, profilePic?: string) => void;
}

export function WelcomeScreen({ onComplete }: WelcomeScreenProps) {
  const [nickname, setNickname] = useState("");
  const [profilePic, setProfilePic] = useState<string | null>(null);
  const [error, setError] = useState("");
  const picInputRef = useRef<HTMLInputElement>(null);

  const handlePicChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setProfilePic(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nickname.trim();
    if (!trimmed) {
      setError("Please enter a nickname to continue.");
      return;
    }
    localStorage.setItem("spotify_nickname", trimmed);
    if (profilePic) {
      localStorage.setItem("spotify_profile_pic", profilePic);
    }
    onComplete(trimmed, profilePic ?? undefined);
  };

  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center z-50"
      style={{
        background:
          "linear-gradient(135deg, #0a0a0a 0%, #0d2218 50%, #0a0a0a 100%)",
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="flex flex-col items-center gap-6 w-full max-w-sm px-8"
      >
        {/* Logo */}
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5, type: "spring" }}
        >
          <SpotifyLogo size={96} />
        </motion.div>

        {/* Brand name */}
        <motion.h1
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-4xl font-bold tracking-tight"
          style={{ color: "var(--sp-green)" }}
        >
          Spotify
        </motion.h1>

        {/* Welcome text */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center"
        >
          <h2
            className="text-2xl font-bold mb-1"
            style={{ color: "var(--sp-text)" }}
          >
            Welcome
          </h2>
          <p className="text-sm" style={{ color: "var(--sp-text-secondary)" }}>
            Set up your profile to get started
          </p>
        </motion.div>

        {/* Input form */}
        <motion.form
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          onSubmit={handleSubmit}
          className="w-full flex flex-col gap-4"
        >
          {/* Profile picture + nickname side by side */}
          <div className="flex items-center gap-4">
            {/* Profile pic button */}
            <button
              type="button"
              onClick={() => picInputRef.current?.click()}
              className="relative w-16 h-16 rounded-full overflow-hidden flex-shrink-0 group transition-all hover:ring-2"
              style={{ backgroundColor: "var(--sp-elevated, #2a2a2a)" }}
              aria-label="Add profile picture"
            >
              {profilePic ? (
                <img
                  src={profilePic}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-0.5">
                  <span className="text-2xl">👤</span>
                  <span
                    className="text-[9px] font-semibold"
                    style={{ color: "var(--sp-green)" }}
                  >
                    Add photo
                  </span>
                </div>
              )}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <span className="text-[10px] font-semibold text-white text-center leading-tight px-1">
                  {profilePic ? "Change" : "Add photo"}
                </span>
              </div>
            </button>
            <input
              ref={picInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePicChange}
            />

            {/* Nickname input */}
            <div className="flex-1 flex flex-col gap-1">
              <label
                htmlFor="welcome-nickname"
                className="text-xs"
                style={{ color: "var(--sp-text-secondary, #aaa)" }}
              >
                Your nickname
              </label>
              <Input
                id="welcome-nickname"
                data-ocid="welcome.input"
                placeholder="e.g. MusicLover"
                value={nickname}
                onChange={(e) => {
                  setNickname(e.target.value);
                  setError("");
                }}
                autoFocus
                className="text-sm"
                style={{
                  backgroundColor: "var(--sp-elevated, #2a2a2a)",
                  border: error
                    ? "1px solid #e22"
                    : "1px solid var(--sp-elevated, #2a2a2a)",
                  color: "var(--sp-text)",
                }}
              />
            </div>
          </div>

          {error && (
            <p
              data-ocid="welcome.error_state"
              className="text-xs text-center"
              style={{ color: "#ef4444" }}
            >
              {error}
            </p>
          )}
          <Button
            data-ocid="welcome.primary_button"
            type="submit"
            className="w-full font-bold text-base rounded-full py-3 transition-all hover:scale-105 active:scale-95"
            style={{
              backgroundColor: "var(--sp-green)",
              color: "#000",
            }}
          >
            Let&apos;s Go
          </Button>
        </motion.form>
      </motion.div>
    </div>
  );
}
