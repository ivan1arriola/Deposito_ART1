"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api } from "@/lib/api";
import type { MainView, StockDashboardData } from "@/types/views";

export type StockLoadProfile = {
  key: "summary" | "historial" | "prestamos";
  options: {
    includeHistorial?: boolean;
    includePrestamos?: boolean;
    limit?: number;
  };
};

type ProfileState = {
  data: StockDashboardData | null;
  error: string | null;
  loading: boolean;
  sessionKey: string | null;
};

type ProfileStates = Partial<Record<StockLoadProfile["key"], ProfileState>>;

const EMPTY_PROFILE_STATE: ProfileState = {
  data: null,
  error: null,
  loading: false,
  sessionKey: null,
};

export function getStockLoadProfile(view: MainView): StockLoadProfile | null {
  if (view === "stock_historial") {
    return {
      key: "historial",
      options: { includeHistorial: true, includePrestamos: false },
    };
  }
  if (
    view === "stock_prestamos" ||
    view === "formularios" ||
    view === "prestamos_registrar" ||
    view === "prestamos_vigentes" ||
    view === "prestamos_historial"
  ) {
    return {
      key: "prestamos",
      options: { includeHistorial: false, includePrestamos: true },
    };
  }
  if (
    view === "stock" ||
    view === "stock_total" ||
    view === "stock_actual" ||
    view === "stock_alta" ||
    view === "stock_baja"
  ) {
    return {
      key: "summary",
      options: { includeHistorial: false, includePrestamos: false },
    };
  }
  return null;
}

function getStockUrl(options: StockLoadProfile["options"]): string {
  const params = new URLSearchParams();
  if (options.includeHistorial === false) params.set("includeHistorial", "0");
  if (options.includePrestamos === false) params.set("includePrestamos", "0");

  const fallbackLimit =
    typeof options.limit === "number"
      ? options.limit
      : options.includeHistorial
        ? 300
        : options.includePrestamos
          ? 250
          : undefined;

  if (typeof fallbackLimit === "number" && Number.isInteger(fallbackLimit) && fallbackLimit > 0) {
    params.set("limit", String(fallbackLimit));
  }

  const query = params.toString();
  return query ? `/api/stock?${query}` : "/api/stock";
}

type InFlightRequest = {
  controller: AbortController;
  requestId: number;
  promise: Promise<void>;
};

type UseStockProfileDataOptions = {
  activeView: MainView;
  enabled: boolean;
  invalidationKey: number;
  sessionKey: string | null;
};

export function useStockProfileData({
  activeView,
  enabled,
  invalidationKey,
  sessionKey,
}: UseStockProfileDataOptions) {
  const profile = useMemo(() => getStockLoadProfile(activeView), [activeView]);
  const [profileStates, setProfileStates] = useState<ProfileStates>({});
  const profileStatesRef = useRef(profileStates);
  profileStatesRef.current = profileStates;
  const requestsRef = useRef<Partial<Record<StockLoadProfile["key"], InFlightRequest>>>({});
  const requestIdsRef = useRef<Record<StockLoadProfile["key"], number>>({
    summary: 0,
    historial: 0,
    prestamos: 0,
  });
  const lastActiveKeyRef = useRef<string | null>(null);
  const invalidationKeyRef = useRef(invalidationKey);
  const enabledRef = useRef(enabled);
  const sessionKeyRef = useRef(sessionKey);
  const activeProfileKeyRef = useRef<StockLoadProfile["key"] | null>(
    enabled && sessionKey ? (profile?.key ?? null) : null
  );

  enabledRef.current = enabled;
  sessionKeyRef.current = sessionKey;
  activeProfileKeyRef.current = enabled && sessionKey ? (profile?.key ?? null) : null;

  const loadProfile = useCallback(
    (targetProfile: StockLoadProfile, force: boolean): Promise<void> => {
      const { key } = targetProfile;
      if (!enabledRef.current || !sessionKeyRef.current || activeProfileKeyRef.current !== key) {
        return Promise.resolve();
      }

      const activeRequest = requestsRef.current[key];
      if (activeRequest && !force) return activeRequest.promise;

      if (activeRequest) {
        activeRequest.controller.abort();
      }

      const controller = new AbortController();
      const requestId = requestIdsRef.current[key] + 1;
      requestIdsRef.current[key] = requestId;
      setProfileStates((current) => ({
        ...current,
        [key]: {
          ...(current[key]?.sessionKey === sessionKey ? current[key] : EMPTY_PROFILE_STATE),
          loading: true,
          error: null,
          sessionKey,
        },
      }));

      const isCurrentRequest = () =>
        requestIdsRef.current[key] === requestId &&
        activeProfileKeyRef.current === key &&
        enabledRef.current &&
        sessionKeyRef.current === sessionKey;

      const promise = (async () => {
        try {
          const data = await api<StockDashboardData>(getStockUrl(targetProfile.options), {
            signal: controller.signal,
          });
          if (!isCurrentRequest()) return;
          setProfileStates((current) => ({
            ...current,
            [key]: { data, error: null, loading: false, sessionKey },
          }));
        } catch (error: unknown) {
          if (!isCurrentRequest()) return;
          if (
            (error instanceof Error && error.name === "AbortError") ||
            (error instanceof DOMException && error.name === "AbortError")
          ) {
            return;
          }
          setProfileStates((current) => ({
            ...current,
            [key]: {
              data: current[key]?.sessionKey === sessionKey ? (current[key]?.data ?? null) : null,
              error: error instanceof Error ? error.message : "No se pudo cargar el stock.",
              loading: false,
              sessionKey,
            },
          }));
        } finally {
          if (requestIdsRef.current[key] === requestId) {
            requestsRef.current[key] = undefined;
            if (isCurrentRequest()) {
              setProfileStates((current) => ({
                ...current,
                [key]: { ...current[key], loading: false },
              }));
            }
          }
        }
      })();

      requestsRef.current[key] = { controller, requestId, promise };
      return promise;
    },
    [sessionKey]
  );

  const storedProfileState = enabled && sessionKey && profile ? profileStates[profile.key] : null;
  const activeProfileState =
    storedProfileState?.sessionKey === sessionKey ? storedProfileState : EMPTY_PROFILE_STATE;

  useEffect(() => {
    if (enabled && sessionKey && profile && !activeProfileState.data && !activeProfileState.error) {
      void loadProfile(profile, false);
    }
  }, [
    activeProfileState.data,
    activeProfileState.error,
    enabled,
    loadProfile,
    profile,
    sessionKey,
  ]);

  useEffect(() => {
    if (!enabled || !sessionKey || !profile) {
      if (!enabled || !sessionKey) {
        for (const key of ["summary", "historial", "prestamos"] as const) {
          requestsRef.current[key]?.controller.abort();
          requestsRef.current[key] = undefined;
          requestIdsRef.current[key] += 1;
        }
        setProfileStates({});
      }
      lastActiveKeyRef.current = null;
      return;
    }

    const nextVisitKey = `${sessionKey}:${profile.key}`;
    const isReturningToProfile =
      lastActiveKeyRef.current !== null && lastActiveKeyRef.current !== nextVisitKey;
    lastActiveKeyRef.current = nextVisitKey;

    const returningState = profileStatesRef.current[profile.key];
    if (isReturningToProfile && returningState?.sessionKey === sessionKey && returningState.error) {
      setProfileStates((current) => ({
        ...current,
        [profile.key]: { ...returningState, error: null },
      }));
    }

    const activeKey = profile.key;
    const requests = requestsRef.current;
    const requestIds = requestIdsRef.current;
    return () => {
      const request = requests[activeKey];
      if (!request) return;
      request.controller.abort();
      requests[activeKey] = undefined;
      requestIds[activeKey] += 1;
    };
  }, [enabled, profile, sessionKey]);

  useEffect(() => {
    if (invalidationKeyRef.current === invalidationKey) return;
    invalidationKeyRef.current = invalidationKey;
    for (const key of ["summary", "historial", "prestamos"] as const) {
      requestsRef.current[key]?.controller.abort();
      requestsRef.current[key] = undefined;
      requestIdsRef.current[key] += 1;
    }
    setProfileStates({});
    if (enabled && sessionKey && profile) void loadProfile(profile, false);
  }, [enabled, invalidationKey, loadProfile, profile, sessionKey]);

  const reload = useCallback(() => {
    if (!enabled || !sessionKey || !profile) return Promise.resolve();
    if (activeProfileKeyRef.current !== profile.key) return Promise.resolve();
    return loadProfile(profile, true);
  }, [enabled, loadProfile, profile, sessionKey]);

  const state = activeProfileState ?? EMPTY_PROFILE_STATE;

  return {
    profile,
    data: state.data,
    loading: state.loading,
    error: state.error,
    reload,
  };
}
