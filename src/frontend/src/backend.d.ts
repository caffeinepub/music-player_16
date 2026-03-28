import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Playlist {
    name: string;
    trackIds: Array<string>;
}
export interface Track {
    id: string;
    title: string;
    duration: bigint;
    album: string;
    audioUrl: string;
    albumArtUrl: string;
    genre: string;
    artist: string;
}
export interface backendInterface {
    addTrackToPlaylist(playlistName: string, trackId: string): Promise<void>;
    createPlaylist(name: string): Promise<void>;
    deletePlaylist(name: string): Promise<void>;
    findTrack(id: string): Promise<Track>;
    getAllPlaylists(): Promise<Array<Playlist>>;
    getAllTracks(): Promise<Array<Track>>;
    getPlaylistTracks(playlistName: string): Promise<Array<Track>>;
    removeTrackFromPlaylist(playlistName: string, trackId: string): Promise<void>;
}
