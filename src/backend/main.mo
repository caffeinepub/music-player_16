import Map "mo:core/Map";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Array "mo:core/Array";
import Order "mo:core/Order";

actor {
  type Track = {
    id : Text;
    title : Text;
    artist : Text;
    album : Text;
    duration : Nat;
    genre : Text;
    albumArtUrl : Text;
    audioUrl : Text;
  };

  type Playlist = {
    name : Text;
    trackIds : [Text];
  };

  module Playlist {
    public func compare(playlist1 : Playlist, playlist2 : Playlist) : Order.Order {
      Text.compare(playlist1.name, playlist2.name);
    };
  };

  // Seed tracks - stored as static array
  let tracks : [Track] = [
    {
      id = "1";
      title = "Bohemian Rhapsody";
      artist = "Queen";
      album = "A Night at the Opera";
      duration = 354;
      genre = "Rock";
      albumArtUrl = "https://musicapp.com/images/queen.jpg";
      audioUrl = "https://musicapp.com/audio/bohemian.mp3";
    },
    {
      id = "2";
      title = "Shape of You";
      artist = "Ed Sheeran";
      album = "Divide";
      duration = 233;
      genre = "Pop";
      albumArtUrl = "https://musicapp.com/images/edsheeran.jpg";
      audioUrl = "https://musicapp.com/audio/shapeofyou.mp3";
    },
    {
      id = "3";
      title = "Take Five";
      artist = "The Dave Brubeck Quartet";
      album = "Time Out";
      duration = 324;
      genre = "Jazz";
      albumArtUrl = "https://musicapp.com/images/brubeck.jpg";
      audioUrl = "https://musicapp.com/audio/takefive.mp3";
    },
    {
      id = "4";
      title = "Billie Jean";
      artist = "Michael Jackson";
      album = "Thriller";
      duration = 293;
      genre = "Pop";
      albumArtUrl = "https://musicapp.com/images/mj.jpg";
      audioUrl = "https://musicapp.com/audio/billiejean.mp3";
    },
    {
      id = "5";
      title = "Lose Yourself";
      artist = "Eminem";
      album = "8 Mile";
      duration = 326;
      genre = "Rap";
      albumArtUrl = "https://musicapp.com/images/eminem.jpg";
      audioUrl = "https://musicapp.com/audio/loseyourself.mp3";
    },
    {
      id = "6";
      title = "Hotel California";
      artist = "Eagles";
      album = "Hotel California";
      duration = 390;
      genre = "Rock";
      albumArtUrl = "https://musicapp.com/images/eagles.jpg";
      audioUrl = "https://musicapp.com/audio/hotelcalifornia.mp3";
    },
    {
      id = "7";
      title = "Stairway to Heaven";
      artist = "Led Zeppelin";
      album = "Led Zeppelin IV";
      duration = 482;
      genre = "Rock";
      albumArtUrl = "https://musicapp.com/images/zeppelin.jpg";
      audioUrl = "https://musicapp.com/audio/stairway.mp3";
    },
    {
      id = "8";
      title = "Imagine";
      artist = "John Lennon";
      album = "Imagine";
      duration = 183;
      genre = "Pop";
      albumArtUrl = "https://musicapp.com/images/lennon.jpg";
      audioUrl = "https://musicapp.com/audio/imagine.mp3";
    },
  ];

  // Store playlists persistently
  let playlists = Map.empty<Text, Playlist>();

  // Get all tracks
  public query ({ caller }) func getAllTracks() : async [Track] {
    tracks;
  };

  // Find track by id
  public query ({ caller }) func findTrack(id : Text) : async Track {
    switch (tracks.find(func(t) { t.id == id })) {
      case (null) { Runtime.trap("Track not found") };
      case (?track) { track };
    };
  };

  // Create new playlist
  public shared ({ caller }) func createPlaylist(name : Text) : async () {
    if (playlists.containsKey(name)) {
      Runtime.trap("Playlist already exists");
    };
    let playlist : Playlist = {
      name;
      trackIds = [];
    };
    playlists.add(name, playlist);
  };

  // Add track to playlist
  public shared ({ caller }) func addTrackToPlaylist(playlistName : Text, trackId : Text) : async () {
    switch (playlists.get(playlistName)) {
      case (null) {
        Runtime.trap("Playlist not found");
      };
      case (?playlist) {
        if (playlist.trackIds.any(func(id) { id == trackId })) {
          Runtime.trap("Track already in playlist");
        };
        let newTrackIds = playlist.trackIds.concat([trackId]);
        let updatedPlaylist : Playlist = {
          name = playlist.name;
          trackIds = newTrackIds;
        };
        playlists.add(playlistName, updatedPlaylist);
      };
    };
  };

  // Remove track from playlist
  public shared ({ caller }) func removeTrackFromPlaylist(playlistName : Text, trackId : Text) : async () {
    switch (playlists.get(playlistName)) {
      case (null) {
        Runtime.trap("Playlist not found");
      };
      case (?playlist) {
        let newTrackIds = playlist.trackIds.filter(func(id) { id != trackId });
        let updatedPlaylist : Playlist = {
          name = playlist.name;
          trackIds = newTrackIds;
        };
        playlists.add(playlistName, updatedPlaylist);
      };
    };
  };

  // Delete playlist
  public shared ({ caller }) func deletePlaylist(name : Text) : async () {
    if (not playlists.containsKey(name)) {
      Runtime.trap("Playlist not found");
    };
    playlists.remove(name);
  };

  // Get all playlists
  public query ({ caller }) func getAllPlaylists() : async [Playlist] {
    playlists.values().toArray().sort(); // implicitly uses Playlist.compare
  };

  // Get tracks in a playlist
  public query ({ caller }) func getPlaylistTracks(playlistName : Text) : async [Track] {
    switch (playlists.get(playlistName)) {
      case (null) {
        Runtime.trap("Playlist not found");
      };
      case (?playlist) {
        playlist.trackIds.map(
          func(trackId) {
            switch (tracks.find(func(t) { t.id == trackId })) {
              case (null) {
                Runtime.trap("Track not found");
              };
              case (?track) { track };
            };
          }
        );
      };
    };
  };
};
