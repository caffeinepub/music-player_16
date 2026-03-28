import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";

interface UploadModalProps {
  file: File | null;
  onConfirm: (name: string, artist: string) => void;
  onCancel: () => void;
}

function stripExtension(filename: string): string {
  return filename.replace(/\.[^/.]+$/, "");
}

function parseName(filename: string): { title: string; artist: string } {
  const base = stripExtension(filename);
  const parts = base.split(" - ");
  if (parts.length >= 2) {
    return { title: parts.slice(1).join(" - "), artist: parts[0] };
  }
  return { title: base, artist: "" };
}

export function UploadModal({ file, onConfirm, onCancel }: UploadModalProps) {
  const parsed = file ? parseName(file.name) : { title: "", artist: "" };
  const [title, setTitle] = useState(parsed.title);
  const [artist, setArtist] = useState(parsed.artist);

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const t = title.trim() || parsed.title || "Untitled";
    onConfirm(t, artist.trim());
  };

  return (
    <Dialog open={!!file} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent
        data-ocid="upload.dialog"
        style={{
          backgroundColor: "var(--sp-panel)",
          border: "1px solid var(--sp-elevated)",
          color: "var(--sp-text)",
        }}
      >
        <DialogHeader>
          <DialogTitle style={{ color: "var(--sp-text)" }}>
            Name your track
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleConfirm} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="track-title"
              style={{ color: "var(--sp-text-secondary)" }}
            >
              Track name
            </Label>
            <Input
              id="track-title"
              data-ocid="upload.input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Track name"
              style={{
                backgroundColor: "var(--sp-elevated)",
                border: "1px solid var(--sp-muted)",
                color: "var(--sp-text)",
              }}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="track-artist"
              style={{ color: "var(--sp-text-secondary)" }}
            >
              Artist (optional)
            </Label>
            <Input
              id="track-artist"
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              placeholder="Artist name"
              style={{
                backgroundColor: "var(--sp-elevated)",
                border: "1px solid var(--sp-muted)",
                color: "var(--sp-text)",
              }}
            />
          </div>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              data-ocid="upload.cancel_button"
              variant="ghost"
              onClick={onCancel}
              style={{ color: "var(--sp-text-secondary)" }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              data-ocid="upload.submit_button"
              style={{ backgroundColor: "var(--sp-green)", color: "#000" }}
            >
              Add Track
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
