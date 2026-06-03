export type MoodAnalysis = {
  title: string;
  description: string;
  moodTags: string[];
  searchKeywords: string[];
  trackSearchKeywords?: string[];
  playlistSearchKeywords?: string[];
};

export type SpotifyTrack = {
  id: string;
  title: string;
  artist: string;
  album: string;
  albumCover: string;
  releaseDate: string;
  popularity?: number;
  playCount?: number;
  spotifyUrl: string;
  previewUrl?: string;
  durationMs?: number;
};

export type SpotifyPlaylist = {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  owner: string;
  spotifyUrl: string;
  trackCount: number | null;
};

export type RecommendationBundle = {
  prompt: string;
  analysis: MoodAnalysis;
  tracks: SpotifyTrack[];
  playlists: SpotifyPlaylist[];
  createdAt: string;
};
