import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  buildPdfProgressLabel,
  formatElapsedTimer,
  phaseLog,
  type BulkDeliveryPdfPhase,
  type HojasEntregaPdfServerMetrics,
} from "./pdfProgress";

export function usePdfProgress(count: number) {
  const [loading, setLoading] = useState(false);
  const [phase, setPhaseState] = useState<BulkDeliveryPdfPhase>("idle");
  const [startedAtMs, setStartedAtMs] = useState<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [msPerHoja, setMsPerHoja] = useState(450);
  const [logEntries, setLogEntries] = useState<string[]>([]);
  const startedAt = useRef<number | null>(null);
  const lastPhase = useRef<BulkDeliveryPdfPhase>("idle");

  const appendLog = useCallback((message: string) => {
    const elapsed = startedAt.current === null ? 0 : Math.max(0, Date.now() - startedAt.current);
    const label = formatElapsedTimer(elapsed) ?? "00:00";
    setLogEntries((previous) => [...previous, `${label} | ${message}`].slice(-12));
  }, []);

  const setPhase = useCallback(
    (next: BulkDeliveryPdfPhase) => {
      setPhaseState(next);
      if (lastPhase.current === next) return;
      lastPhase.current = next;
      const message = phaseLog(next, count);
      if (message) appendLog(message);
    },
    [appendLog, count]
  );

  const begin = useCallback(() => {
    lastPhase.current = "idle";
    startedAt.current = Date.now();
    setLogEntries([]);
    setStartedAtMs(startedAt.current);
    setElapsedMs(0);
    setLoading(true);
    setPhase("requesting");
  }, [setPhase]);

  const finish = useCallback(() => {
    setLoading(false);
    setPhase("idle");
    startedAt.current = null;
    setStartedAtMs(null);
    setElapsedMs(0);
  }, [setPhase]);

  const recordMetrics = useCallback((metrics: HojasEntregaPdfServerMetrics | null) => {
    if (!metrics || metrics.totalMs === null || metrics.hojas === null || metrics.hojas <= 0)
      return;
    const measured = metrics.totalMs / metrics.hojas;
    if (Number.isFinite(measured) && measured > 0) {
      setMsPerHoja((previous) => Math.round(previous * 0.7 + measured * 0.3));
    }
  }, []);

  useEffect(() => {
    if (!loading || startedAtMs === null) return;
    const interval = window.setInterval(() => {
      setElapsedMs(Math.max(0, Date.now() - startedAtMs));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [loading, startedAtMs]);

  const label = useMemo(
    () =>
      buildPdfProgressLabel(loading, count, {
        phase,
        startedAtMs,
        elapsedMs,
        msPerHoja,
        logEntries,
      }),
    [loading, count, phase, startedAtMs, elapsedMs, msPerHoja, logEntries]
  );

  return { loading, label, begin, finish, setPhase, appendLog, recordMetrics };
}
