import type { MoodAnalysis, SpotifyPlaylist, SpotifyTrack } from "../types";

const STATIC_SPOTIFY_ACCESS_TOKEN = import.meta.env.VITE_SPOTIFY_ACCESS_TOKEN;
const PLAYLIST_COUNT_TIMEOUT_MS = 900;

type SpotifyTokenResponse = {
  accessToken?: string;
  access_token?: string;
  expiresIn?: number;
  expires_in?: number;
};

let spotifyTokenCache: { accessToken: string; expiresAt: number } | null = null;

type SpotifyImage = {
  url: string;
};

type SpotifyArtist = {
  name: string;
};

type SpotifyTrackItem = {
  id: string;
  name: string;
  artists: SpotifyArtist[];
  album: {
    name: string;
    images: SpotifyImage[];
    release_date: string;
  };
  external_urls: {
    spotify: string;
  };
  popularity?: number;
  preview_url?: string | null;
  duration_ms?: number;
};

type SpotifyPlaylistItem = {
  id: string;
  name: string;
  description?: string | null;
  images: SpotifyImage[];
  owner?: {
    display_name?: string;
  } | null;
  external_urls: {
    spotify: string;
  };
  tracks?: {
    total: number;
  } | null;
  items?: {
    total: number;
  } | null;
};

type SpotifySearchResponse = {
  tracks?: {
    items?: Array<SpotifyTrackItem | null>;
  };
  playlists?: {
    items?: Array<SpotifyPlaylistItem | null>;
  };
};

type SpotifyPlaylistDetailResponse = {
  items?: {
    total?: number;
  } | null;
  tracks?: {
    total?: number;
  } | null;
};

type TrackSearchResult = {
  data: SpotifySearchResponse;
  query: string;
  queryIndex: number;
};

function mapTrack(item: SpotifyTrackItem): SpotifyTrack {
  return {
    id: item.id,
    title: item.name,
    artist: item.artists.map((artist) => artist.name).join(", "),
    album: item.album.name,
    albumCover: item.album.images[0]?.url ?? "",
    releaseDate: item.album.release_date,
    popularity: item.popularity,
    spotifyUrl: `https://open.spotify.com/track/${item.id}`,
    previewUrl: item.preview_url ?? undefined,
    durationMs: item.duration_ms,
  };
}

function mapPlaylist(item: SpotifyPlaylistItem): SpotifyPlaylist {
  return {
    id: item.id,
    name: item.name,
    description: item.description ?? "Spotify에서 제공하는 추천 플레이리스트입니다.",
    imageUrl: item.images[0]?.url ?? "",
    owner: item.owner?.display_name ?? "Spotify",
    spotifyUrl: `https://open.spotify.com/playlist/${item.id}`,
    trackCount: item.items?.total ?? item.tracks?.total ?? null,
  };
}

function uniqueById<T extends { id: string }>(items: T[]) {
  const seenIds = new Set<string>();
  return items.filter((item) => {
    if (seenIds.has(item.id)) {
      return false;
    }

    seenIds.add(item.id);
    return true;
  });
}

function uniqueStrings(items: string[]) {
  const seen = new Set<string>();
  return items.filter((item) => {
    const normalized = item.trim().toLowerCase();

    if (!normalized || seen.has(normalized)) {
      return false;
    }

    seen.add(normalized);
    return true;
  });
}

function isSpotifyTrackItem(item: SpotifyTrackItem | null): item is SpotifyTrackItem {
  return Boolean(item);
}

function isSpotifyPlaylistItem(item: SpotifyPlaylistItem | null): item is SpotifyPlaylistItem {
  return Boolean(item);
}

async function getSpotifyAccessToken() {
  if (STATIC_SPOTIFY_ACCESS_TOKEN) {
    return STATIC_SPOTIFY_ACCESS_TOKEN;
  }

  if (spotifyTokenCache && Date.now() < spotifyTokenCache.expiresAt) {
    return spotifyTokenCache.accessToken;
  }

  const response = await fetch("/api/spotify-token");

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Spotify 토큰 발급에 실패했습니다. ${response.status} ${errorText}`);
  }

  const data = (await response.json()) as SpotifyTokenResponse;
  const accessToken = data.accessToken ?? data.access_token;
  const expiresIn = data.expiresIn ?? data.expires_in ?? 3600;

  if (!accessToken) {
    throw new Error("Spotify 토큰 응답 형식이 올바르지 않습니다.");
  }

  spotifyTokenCache = {
    accessToken,
    expiresAt: Date.now() + Math.max(expiresIn - 60, 60) * 1000,
  };

  return accessToken;
}

async function searchSpotify(query: string, type: "track" | "playlist", limit = 4) {
  const params = new URLSearchParams({
    q: query,
    type,
    limit: String(limit),
    market: "KR",
  });
  const accessToken = await getSpotifyAccessToken();

  const response = await fetch(`https://api.spotify.com/v1/search?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Spotify API 요청에 실패했습니다. ${response.status} ${errorText}`);
  }

  return (await response.json()) as SpotifySearchResponse;
}

function getAnalysisText(analysis: MoodAnalysis) {
  return [
    analysis.title,
    analysis.description,
    ...analysis.moodTags,
    ...analysis.searchKeywords,
    ...(analysis.trackSearchKeywords ?? []),
    ...(analysis.playlistSearchKeywords ?? []),
  ]
    .join(" ")
    .toLowerCase();
}

function deriveTrackSearchKeywords(analysis: MoodAnalysis) {
  const text = getAnalysisText(analysis);
  const derived: string[] = [];

  if (text.includes("italian") || text.includes("이탈리아")) {
    derived.push("genre:italian", "artist:Andrea Bocelli", "artist:Eros Ramazzotti", "track:Volare");
  }

  if (text.includes("classical") || text.includes("클래식") || text.includes("orchestral")) {
    derived.push("genre:classical", "classical piano", "orchestral classical");
  }

  if (text.includes("jazz") || text.includes("재즈")) {
    derived.push("genre:jazz", "smooth jazz", "vocal jazz");
  }

  if (text.includes("k-pop") || text.includes("kpop") || text.includes("케이팝")) {
    derived.push("genre:k-pop", "k-pop hits", "korean pop");
  }

  if (text.includes("hip hop") || text.includes("hiphop") || text.includes("힙합")) {
    derived.push("genre:hip-hop", "korean hip hop", "chill rap");
  }

  if (text.includes("rock") || text.includes("밴드") || text.includes("록")) {
    derived.push("genre:rock", "indie rock", "alternative rock");
  }

  if (text.includes("edm") || text.includes("electronic") || text.includes("일렉")) {
    derived.push("genre:edm", "house music", "electronic pop");
  }

  return derived;
}

function getTrackQueries(analysis: MoodAnalysis) {
  const aiTrackQueries = analysis.trackSearchKeywords ?? [];
  const derivedQueries = deriveTrackSearchKeywords(analysis);
  const fallbackQueries = analysis.searchKeywords.map((keyword) =>
    keyword
      .replace(/\bplaylist\b/gi, "")
      .replace(/\bmusic\b/gi, "")
      .replace(/\bvibes\b/gi, "")
      .replace(/\bsongs\b/gi, "")
      .trim(),
  );

  return uniqueStrings([...aiTrackQueries, ...derivedQueries, ...fallbackQueries]).slice(0, 5);
}

function getPlaylistQueries(analysis: MoodAnalysis) {
  return uniqueStrings([...(analysis.playlistSearchKeywords ?? []), ...analysis.searchKeywords]).slice(0, 4);
}

function getTokens(text: string) {
  const stopWords = new Set([
    "music",
    "playlist",
    "songs",
    "song",
    "hits",
    "vibes",
    "relaxing",
    "classic",
    "dinner",
    "with",
    "for",
    "and",
    "the",
  ]);

  return text
    .toLowerCase()
    .replace(/artist:|track:|genre:/g, " ")
    .replace(/[^a-z0-9가-힣\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 2 && !stopWords.has(token));
}

function scoreTrack(track: SpotifyTrack, query: string, queryIndex: number) {
  const searchableText = `${track.title} ${track.artist} ${track.album}`.toLowerCase();
  const normalizedQuery = query.toLowerCase();
  let score = (track.popularity ?? 0) / 100 - queryIndex * 0.08;

  if (normalizedQuery.startsWith("artist:")) {
    const artistQuery = normalizedQuery.replace("artist:", "").trim();
    if (searchableText.includes(artistQuery)) {
      score += 8;
    }
  }

  if (normalizedQuery.startsWith("track:")) {
    const trackQuery = normalizedQuery.replace("track:", "").trim();
    if (track.title.toLowerCase().includes(trackQuery)) {
      score += 8;
    }
  }

  if (normalizedQuery.startsWith("genre:")) {
    score += 3;
  }

  for (const token of getTokens(query)) {
    if (searchableText.includes(token)) {
      score += 1.2;
    }
  }

  return score;
}

function createTimeoutSignal(timeoutMs: number) {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  return {
    signal: controller.signal,
    clear: () => window.clearTimeout(timeoutId),
  };
}

async function fetchPlaylistTrackCount(playlistId: string) {
  const params = new URLSearchParams({
    fields: "items(total),tracks(total)",
    market: "KR",
  });
  const timeout = createTimeoutSignal(PLAYLIST_COUNT_TIMEOUT_MS);

  try {
    const accessToken = await getSpotifyAccessToken();
    const response = await fetch(`https://api.spotify.com/v1/playlists/${playlistId}?${params.toString()}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      signal: timeout.signal,
    });

    if (!response.ok) {
      return null;
    }

    const data = (await response.json()) as SpotifyPlaylistDetailResponse;
    return typeof data.items?.total === "number"
      ? data.items.total
      : typeof data.tracks?.total === "number"
        ? data.tracks.total
        : null;
  } catch {
    return null;
  } finally {
    timeout.clear();
  }
}

async function enrichPlaylistTrackCounts(playlists: SpotifyPlaylist[]) {
  const countResults = await Promise.allSettled(
    playlists.map(async (playlist) => ({
      id: playlist.id,
      trackCount: playlist.trackCount ?? (await fetchPlaylistTrackCount(playlist.id)),
    })),
  );

  const countsById = new Map(
    countResults
      .filter((result): result is PromiseFulfilledResult<{ id: string; trackCount: number | null }> => result.status === "fulfilled")
      .map((result) => [result.value.id, result.value.trackCount]),
  );

  return playlists.map((playlist) => ({
    ...playlist,
    trackCount: countsById.get(playlist.id) ?? playlist.trackCount,
  }));
}

export async function searchSpotifyByAnalysis(analysis: MoodAnalysis) {
  const trackQueries = getTrackQueries(analysis);
  const playlistQueries = getPlaylistQueries(analysis);

  if (trackQueries.length === 0 && playlistQueries.length === 0) {
    throw new Error("Spotify 검색 키워드가 비어 있습니다.");
  }

  const trackResults = await Promise.allSettled(
    trackQueries.map(async (query, queryIndex) => ({
      data: await searchSpotify(query, "track", 4),
      query,
      queryIndex,
    })),
  );
  const playlistResults = await Promise.allSettled(
    playlistQueries.map((query) => searchSpotify(query, "playlist", 2)),
  );

  const trackResponses = trackResults
    .filter((result): result is PromiseFulfilledResult<TrackSearchResult> => result.status === "fulfilled")
    .map((result) => result.value);
  const playlistResponses = playlistResults
    .filter((result): result is PromiseFulfilledResult<SpotifySearchResponse> => result.status === "fulfilled")
    .map((result) => result.value);

  if (trackResponses.length === 0) {
    const reason = trackResults.find((result) => result.status === "rejected");
    throw new Error(
      reason?.status === "rejected"
        ? `Spotify 곡 검색에 실패했습니다. ${reason.reason instanceof Error ? reason.reason.message : ""}`
        : "Spotify 곡 검색에 실패했습니다.",
    );
  }

  const trackCandidates = trackResponses.flatMap((result) =>
    (result.data.tracks?.items ?? []).filter(isSpotifyTrackItem).map((item) => {
      const track = mapTrack(item);

      return {
        track,
        score: scoreTrack(track, result.query, result.queryIndex),
      };
    }),
  );
  const tracks = uniqueById(
    trackCandidates.sort((a, b) => b.score - a.score).map((candidate) => candidate.track),
  ).slice(0, 8);
  const playlists = uniqueById(
    playlistResponses.flatMap((data) =>
      (data.playlists?.items ?? []).filter(isSpotifyPlaylistItem).map(mapPlaylist),
    ),
  ).slice(0, 6);
  const playlistsWithTrackCounts = await enrichPlaylistTrackCounts(playlists);

  if (tracks.length === 0) {
    throw new Error(`Spotify에서 "${trackQueries.join(", ")}"에 맞는 곡을 찾지 못했습니다.`);
  }

  return {
    tracks,
    playlists: playlistsWithTrackCounts,
  };
}

export async function fetchSpotifyTrackById(trackId: string) {
  const accessToken = await getSpotifyAccessToken();
  const params = new URLSearchParams({ market: "KR" });
  const response = await fetch(`https://api.spotify.com/v1/tracks/${trackId}?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Spotify 곡 상세 조회에 실패했습니다. ${response.status} ${errorText}`);
  }

  return mapTrack((await response.json()) as SpotifyTrackItem);
}
