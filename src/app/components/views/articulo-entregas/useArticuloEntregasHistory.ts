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

  const loadHistory = useCallback(
    () =>
      api<ArticuloEntregaHistorialEntry[]>("/api/articulos/entregas")
        .then((items) => {
          setEntregas(items);
        })
        .catch((err: unknown) => {
          setError(
            err instanceof Error ? err.message : "Error al cargar el historial de entregas."
          );
        })
        .finally(() => {
          setLoading(false);
        }),
    []
  );

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    return loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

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
