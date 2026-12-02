import { useCallback, useEffect, useState } from "react";
import type { EtiquetadoDashboardData } from "@/types/etiquetado";
import { api } from "@/lib/api";
import { isAbortError } from "@/lib/isAbortError";
import { useLatestRequest } from "./useLatestRequest";

export function useEtiquetadoData(activeSection: string | null) {
  const [data, setData] = useState<EtiquetadoDashboardData | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { begin, cancel, isCurrent } = useLatestRequest();
  const active = Boolean(activeSection);
  const [wasActive, setWasActive] = useState(active);
  if (wasActive !== active) {
    setWasActive(active);
    if (!active) setRefreshing(false);
  }

  const loading = refreshing || Boolean(active && !data && !error);

  const read = useCallback(() => {
    const { requestId, controller } = begin();
    const { signal } = controller;
    const promise = api<EtiquetadoDashboardData>("/api/etiquetado/dashboard", { signal }).then(
      (result) => {
        if (!isCurrent(requestId, signal)) return;
        setData(result);
        setRefreshing(false);
      },
      (reason: unknown) => {
        if (!isCurrent(requestId, signal)) return;
        setRefreshing(false);
        if (isAbortError(reason)) return;
        setError(
          reason instanceof Error ? reason.message : "No se pudo cargar el modulo de etiquetado."
        );
      }
    );
    return { promise, controller };
  }, [begin, isCurrent]);

  const load = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    await read().promise;
  }, [read]);

  const clearError = useCallback(() => setError(null), []);
  const reset = useCallback(() => {
    cancel();
    setData(null);
    setRefreshing(false);
    setError(null);
  }, [cancel]);

  useEffect(() => {
    if (!active || refreshing || data || error) return;
    const { promise, controller } = read();
    void promise;
    return () => controller.abort();
  }, [active, data, error, refreshing, read]);

  useEffect(() => {
    if (!active) cancel();
  }, [active, cancel]);

  return { data, loading, error, load, reload: load, clearError, reset };
}
