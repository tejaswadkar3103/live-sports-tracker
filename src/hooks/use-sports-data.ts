"use client";

import { useCallback, useEffect, useState } from "react";
import type { SportsResponse, Sport } from "@/lib/sports/types";

type StoredResponse = { endpoint: string; data: SportsResponse };
type StoredError = { endpoint: string; message: string };
const DEFAULT_REFRESH_INTERVAL_SECONDS = 90;

async function requestSportsData(endpoint: string): Promise<SportsResponse> {
  const response = await fetch(endpoint, { cache: "no-store" });
  if (!response.ok) throw new Error(`Sports data could not be loaded (HTTP ${response.status}).`);
  const result = (await response.json()) as SportsResponse;
  if (!Array.isArray(result.matches)) throw new Error("The sports service returned an invalid response.");
  return result;
}

async function getRefreshIntervalMs() {
  const response = await fetch("/api/auth/me", { cache: "no-store" });
  if (!response.ok) throw new Error(`Account preferences could not be loaded (HTTP ${response.status}).`);
  const result = await response.json() as {
    user?: { preference?: { refreshIntervalSeconds?: number } | null } | null;
  };
  const seconds = result.user?.preference?.refreshIntervalSeconds ?? DEFAULT_REFRESH_INTERVAL_SECONDS;
  if (!Number.isInteger(seconds) || seconds < 30 || seconds > 300) {
    throw new Error("The saved live score refresh interval is invalid.");
  }
  return seconds * 1000;
}

export function useSportsData(
  sport: Sport,
  options: { date?: string; poll?: boolean } = {},
) {
  const [stored, setStored] = useState<StoredResponse | null>(null);
  const [storedError, setStoredError] = useState<StoredError | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const endpoint = options.date
    ? `/api/sports/${sport}/fixtures?date=${encodeURIComponent(options.date)}`
    : `/api/sports/${sport}/matches`;

  const data = stored?.endpoint === endpoint ? stored.data : null;
  const error = storedError?.endpoint === endpoint ? storedError.message : null;

  const load = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    try {
      const result = await requestSportsData(endpoint);
      setStored({ endpoint, data: result });
      setStoredError(null);
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : "The sports data request failed.";
      setStoredError({ endpoint, message });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [endpoint]);

  useEffect(() => {
    let active = true;
    requestSportsData(endpoint)
      .then((result) => {
        if (active) {
          setStored({ endpoint, data: result });
          setStoredError(null);
        }
      })
      .catch((reason: unknown) => {
        if (active) {
          const message = reason instanceof Error ? reason.message : "The sports data request failed.";
          setStoredError({ endpoint, message });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    let timer: number | undefined;
    if (options.poll) {
      void getRefreshIntervalMs()
        .catch((reason: unknown) => {
          console.warn(
            "[sports] Could not load the saved refresh interval; using the 90-second default.",
            reason,
          );
          return DEFAULT_REFRESH_INTERVAL_SECONDS * 1000;
        })
        .then((intervalMs) => {
          if (active) {
            timer = window.setInterval(() => {
              if (document.visibilityState === "visible") void load(true);
            }, intervalMs);
          }
        });
    }

    return () => {
      active = false;
      if (timer !== undefined) window.clearInterval(timer);
    };
  }, [endpoint, load, options.poll]);

  return {
    data,
    loading: loading || (!data && !error),
    refreshing,
    error,
    refresh: () => load(true),
  };
}
