"use client";

import { useMemo, useState } from "react";
import { useRemoteResource } from "@/app/hooks/useRemoteResource";

import { api } from "@/lib/api";
import {
  filterArticuloEntregasHistorial,
  summarizeArticuloEntregas,
  type ArticuloEntregaHistorialEntry,
} from "@/lib/articulo-entregas-history";

const requestHistory = () => api<ArticuloEntregaHistorialEntry[]>("/api/articulos/entregas");

/** Carga, actualización y filtros del historial; las métricas se calculan sobre lo filtrado. */
export function useArticuloEntregasHistory() {
  const { data, loading, error, refresh } = useRemoteResource(
    requestHistory,
    "Error al cargar el historial de entregas."
  );
  const entregas = useMemo(() => data ?? [], [data]);
  const [searchTerm, setSearchTerm] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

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
