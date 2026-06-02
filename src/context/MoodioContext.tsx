import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { analyzeMoodPrompt } from "../services/geminiApi";
import { searchSpotifyByAnalysis } from "../services/spotifyApi";
import type { RecommendationBundle, SpotifyTrack } from "../types";

type MoodioContextValue = {
  recommendation: RecommendationBundle | null;
  savedTracks: SpotifyTrack[];
  isLoading: boolean;
  errorMessage: string;
  createRecommendation: (prompt: string) => Promise<boolean>;
  clearError: () => void;
  saveTrack: (track: SpotifyTrack) => void;
  removeTrack: (trackId: string) => void;
  isSaved: (trackId: string) => boolean;
  findTrackById: (trackId: string) => SpotifyTrack | undefined;
};

const SAVED_TRACKS_KEY = "moodio:savedTracks";
const RECOMMENDATION_CACHE_KEY = "moodio:recommendationCache";
const RECOMMENDATION_CACHE_LIMIT = 8;
const MoodioContext = createContext<MoodioContextValue | undefined>(undefined);

function loadSavedTracks(): SpotifyTrack[] {
  try {
    const saved = localStorage.getItem(SAVED_TRACKS_KEY);
    return saved ? (JSON.parse(saved) as SpotifyTrack[]) : [];
  } catch {
    return [];
  }
}

function normalizePrompt(prompt: string) {
  return prompt.trim().replace(/\s+/g, " ").toLowerCase();
}

function loadRecommendationCache() {
  try {
    const saved = localStorage.getItem(RECOMMENDATION_CACHE_KEY);
    return saved ? (JSON.parse(saved) as Record<string, RecommendationBundle>) : {};
  } catch {
    return {};
  }
}

function findCachedRecommendation(prompt: string) {
  return loadRecommendationCache()[normalizePrompt(prompt)] ?? null;
}

function saveRecommendationCache(prompt: string, recommendation: RecommendationBundle) {
  try {
    const cache = loadRecommendationCache();
    const nextCache = {
      ...cache,
      [normalizePrompt(prompt)]: recommendation,
    };
    const recentEntries = Object.entries(nextCache)
      .sort(([, first], [, second]) => Date.parse(second.createdAt) - Date.parse(first.createdAt))
      .slice(0, RECOMMENDATION_CACHE_LIMIT);

    localStorage.setItem(RECOMMENDATION_CACHE_KEY, JSON.stringify(Object.fromEntries(recentEntries)));
  } catch {
    // 캐시 저장 실패는 추천 기능 자체를 막지 않습니다.
  }
}

export function MoodioProvider({ children }: { children: React.ReactNode }) {
  const [recommendation, setRecommendation] = useState<RecommendationBundle | null>(null);
  const [savedTracks, setSavedTracks] = useState<SpotifyTrack[]>(loadSavedTracks);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    localStorage.setItem(SAVED_TRACKS_KEY, JSON.stringify(savedTracks));
  }, [savedTracks]);

  const savedTrackIds = useMemo(() => new Set(savedTracks.map((track) => track.id)), [savedTracks]);

  async function createRecommendation(prompt: string) {
    setErrorMessage("");

    const cachedRecommendation = findCachedRecommendation(prompt);

    if (cachedRecommendation) {
      setRecommendation(cachedRecommendation);
      return true;
    }

    setIsLoading(true);
    setRecommendation(null);

    try {
      const analysis = await analyzeMoodPrompt(prompt);
      const spotifyResults = await searchSpotifyByAnalysis(analysis);
      const nextRecommendation = {
        prompt,
        analysis,
        tracks: spotifyResults.tracks,
        playlists: spotifyResults.playlists,
        createdAt: new Date().toISOString(),
      };

      setRecommendation(nextRecommendation);
      saveRecommendationCache(prompt, nextRecommendation);
      return true;
    } catch (error) {
      const detail = error instanceof Error ? error.message : "알 수 없는 오류";
      setErrorMessage(
        `추천을 만들 수 없습니다. ${detail}`,
      );
      return false;
    } finally {
      setIsLoading(false);
    }
  }

  function saveTrack(track: SpotifyTrack) {
    setSavedTracks((currentTracks) => {
      if (currentTracks.some((currentTrack) => currentTrack.id === track.id)) {
        return currentTracks;
      }

      return [track, ...currentTracks];
    });
  }

  function removeTrack(trackId: string) {
    setSavedTracks((currentTracks) => currentTracks.filter((track) => track.id !== trackId));
  }

  function isSaved(trackId: string) {
    return savedTrackIds.has(trackId);
  }

  function findTrackById(trackId: string) {
    return recommendation?.tracks.find((track) => track.id === trackId) ?? savedTracks.find((track) => track.id === trackId);
  }

  const value = useMemo(
    () => ({
      recommendation,
      savedTracks,
      isLoading,
      errorMessage,
      createRecommendation,
      clearError: () => setErrorMessage(""),
      saveTrack,
      removeTrack,
      isSaved,
      findTrackById,
    }),
    [errorMessage, isLoading, recommendation, savedTrackIds, savedTracks],
  );

  return <MoodioContext.Provider value={value}>{children}</MoodioContext.Provider>;
}

export function useMoodio() {
  const context = useContext(MoodioContext);

  if (!context) {
    throw new Error("useMoodio must be used inside MoodioProvider.");
  }

  return context;
}
