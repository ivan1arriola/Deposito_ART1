"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { api } from "@/lib/api";
import {
  filterArticuloEntregasHistorial,
  summarizeArticuloEntregas,
  type ArticuloEntregaHistorialEntry,
} from "@/lib/articulo-entregas-history";

/** Carga, actualización y filtros del historial; las métricas se calculan sobre lo filtrado. */
export function useArticuloEntregasHistory() {
  const [entregas, setEntregas] = useState<ArticuloEntregaHistorialEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const requestHistory = useCallback(
    () => api<ArticuloEntregaHistorialEntry[]>("/api/articulos/entregas"),
    []
  );

  const receiveHistory = useCallback((history: ArticuloEntregaHistorialEntry[]) => {
    setEntregas(history);
    setLoading(false);
  }, []);

  const receiveError = useCallback((reason: unknown) => {
    setError(reason instanceof Error ? reason.message : "Error al cargar el historial de entregas.");
    setLoading(false);
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    await requestHistory().then(receiveHistory, receiveError);
  }, [requestHistory, receiveHistory, receiveError]);

  useEffect(() => {
    void requestHistory().then(receiveHistory, receiveError);
  }, [requestHistory, receiveHistory, receiveError]);

  const filtered = useMemo(
    () => filterArticuloEntregasHistorial(entregas, { searchTerm, startDate, endDate }),
    [entregas, searchTerm, startDate, endDate]
  );
  const metrics = useMemo(() => summarizeArticuloEntregas(filtered), [filtered]);

  return {
    entregas,
    filtered,
    metrics,
    loading,
    error,
    refresh,
    searchTerm,
    startDate,
    endDate,
    setSearchTerm,
    setStartDate,
    setEndDate,
  };
}
