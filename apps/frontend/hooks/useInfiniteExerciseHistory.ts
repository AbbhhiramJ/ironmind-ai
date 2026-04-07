"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, fetchApi } from "../lib/api";
import type { ExerciseDetailResponse, ExerciseSession, ExerciseStats } from "../lib/types";

interface ExerciseHistoryState {
  exercise: string;
  stats: ExerciseStats | null;
  sessions: ExerciseSession[];
  loading: boolean;
  loadingMore: boolean;
  error: string | null;
  hasMore: boolean;
  sentinelRef: (node: HTMLDivElement | null) => void;
  refresh: () => void;
}

export function useInfiniteExerciseHistory(exerciseName: string): ExerciseHistoryState {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [stats, setStats] = useState<ExerciseStats | null>(null);
  const [sessions, setSessions] = useState<ExerciseSession[]>([]);
  const [exercise, setExercise] = useState(exerciseName);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const loadPage = useCallback(
    async (nextPage: number, replace = false) => {
      try {
        if (replace) {
          setLoading(true);
        } else {
          setLoadingMore(true);
        }

        const data = await fetchApi<ExerciseDetailResponse>(
          `/workouts/exercises/${encodeURIComponent(exerciseName)}?page=${nextPage}&limit=10`
        );

        setExercise(data.exercise);
        setStats(data.stats);
        setSessions((current) => (replace ? data.sessions : [...current, ...data.sessions]));
        setHasMore(data.pagination.hasMore);
        setError(null);
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          router.replace("/login");
          return;
        }

        setError(error instanceof Error ? error.message : "Unable to load exercise history.");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [exerciseName, router]
  );

  useEffect(() => {
    setPage(1);
    setSessions([]);
    setHasMore(true);
    void loadPage(1, true);
  }, [exerciseName, loadPage]);

  const sentinelRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }

      if (!node || !hasMore || loadingMore) {
        return;
      }

      observerRef.current = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry?.isIntersecting) {
            setPage((currentPage) => currentPage + 1);
          }
        },
        {
          rootMargin: "320px"
        }
      );

      observerRef.current.observe(node);
    },
    [hasMore, loadingMore]
  );

  useEffect(() => {
    if (page === 1) {
      return;
    }

    void loadPage(page, false);
  }, [loadPage, page]);

  const refresh = useMemo(
    () => () => {
      setPage(1);
      setSessions([]);
      setHasMore(true);
      void loadPage(1, true);
    },
    [loadPage]
  );

  return {
    exercise,
    stats,
    sessions,
    loading,
    loadingMore,
    error,
    hasMore,
    sentinelRef,
    refresh
  };
}

