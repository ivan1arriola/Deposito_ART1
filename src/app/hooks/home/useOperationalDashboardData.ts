"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import type { MovimientoRecintoViewRow, StockDashboardData } from "@/types/views";

type RecintosApiResponse = {
  generatedAt?: string;
  total?: number;
  rows?: MovimientoRecintoViewRow[];
};

export function useOperationalDashboardData(sessionKey: string | null) {
  const enabled = Boolean(sessionKey);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stockData, setStockData] = useState<StockDashboardData | null>(null);
  const [recintosRows, setRecintosRows] = useState<MovimientoRecintoViewRow[]>([]);
  const [dataSessionKey, setDataSessionKey] = useState<string | null>(null);
  const dataSessionKeyRef = useRef<string | null>(null);
  const requestIdRef = useRef(0);
  const controllerRef = useRef<AbortController | null>(null);
  const inFlightRef = useRef<Promise<void> | null>(null);
  const resetOnNextLoadRef = useRef(true);
  const sessionKeyRef = useRef(sessionKey);

  useEffect(() => {
    sessionKeyRef.current = sessionKey;
  }, [sessionKey]);

  const reloadSummary = useCallback(() => {
    if (!sessionKey) return Promise.resolve();
    if (inFlightRef.current) return inFlightRef.current;

    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    const controller = new AbortController();
    controllerRef.current = controller;
    const requestInit: RequestInit = { signal: controller.signal };

    if (resetOnNextLoadRef.current || dataSessionKeyRef.current !== sessionKey) {
      setStockData(null);
      setRecintosRows([]);
      resetOnNextLoadRef.current = false;
    }
    dataSessionKeyRef.current = sessionKey;
    setDataSessionKey(sessionKey);
    setLoading(true);
    setError(null);

    const request = Promise.all([
      api<StockDashboardData>("/api/stock", requestInit),
      api<RecintosApiResponse>("/api/movimientos/recintos", requestInit),
    ])
      .then(([stockPayload, recintosPayload]) => {
        if (requestIdRef.current !== requestId || sessionKeyRef.current !== sessionKey) return;
        setStockData(stockPayload);
        setRecintosRows(Array.isArray(recintosPayload?.rows) ? recintosPayload.rows : []);
      })
      .catch((err: unknown) => {
        if (
          requestIdRef.current !== requestId ||
          sessionKeyRef.current !== sessionKey ||
          controller.signal.aborted
        )
          return;
        setError(
          err instanceof Error
            ? err.message
            : "No se pudo cargar el resumen operativo del depósito."
        );
      })
      .finally(() => {
        if (requestIdRef.current === requestId && sessionKeyRef.current === sessionKey) {
          setLoading(false);
          controllerRef.current = null;
          inFlightRef.current = null;
        }
      });

    inFlightRef.current = request;
    return request;
  }, [sessionKey]);

  useEffect(() => {
    if (!enabled) {
      resetOnNextLoadRef.current = true;
      requestIdRef.current += 1;
      controllerRef.current?.abort();
      controllerRef.current = null;
      inFlightRef.current = null;
      return;
    }

    const timerId = window.setTimeout(() => void reloadSummary(), 0);
    return () => {
      window.clearTimeout(timerId);
      requestIdRef.current += 1;
      controllerRef.current?.abort();
      controllerRef.current = null;
      inFlightRef.current = null;
    };
  }, [enabled, reloadSummary]);

  const hasCurrentSessionData = Boolean(sessionKey && dataSessionKey === sessionKey);

  return {
    loading: enabled && (!hasCurrentSessionData || loading),
    error: hasCurrentSessionData ? error : null,
    stockData: hasCurrentSessionData ? stockData : null,
    recintosRows: hasCurrentSessionData ? recintosRows : [],
    reloadSummary,
  };
}
