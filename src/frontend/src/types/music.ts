export interface LocalTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  genre: string;
  duration: number; // seconds
  audioUrl: string; // blob URL or remote URL
  albumArtUrl: string;
  isLocal?: boolean;
  uploadProgress?: number; // 0-100
  liked?: boolean;
}

export interface Album {
  id: string;
  name: string;
  trackIds: string[];
  coverArtUrl?: string;
  createdAt: number;
}
