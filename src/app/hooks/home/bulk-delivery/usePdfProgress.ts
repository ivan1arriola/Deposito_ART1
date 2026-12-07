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
  const [phase, setPhase] = useState<BulkDeliveryPdfPhase>("idle");
  const [startedAtMs, setStartedAtMs] = useState<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [msPerHoja, setMsPerHoja] = useState(450);
  const [logEntries, setLogEntries] = useState<string[]>([]);
  const lastPhase = useRef<BulkDeliveryPdfPhase | null>(null);

  const begin = useCallback(() => {
    lastPhase.current = null;
    setLogEntries([]);
    setStartedAtMs(Date.now());
    setElapsedMs(0);
    setLoading(true);
    setPhase("requesting");
  }, []);

  const finish = useCallback(() => {
    setLoading(false);
    setPhase("idle");
    setStartedAtMs(null);
    setElapsedMs(0);
  }, []);

  const appendLog = useCallback(
    (message: string) => {
      const elapsed = startedAtMs === null ? 0 : Math.max(0, Date.now() - startedAtMs);
      const label = formatElapsedTimer(elapsed) ?? "00:00";
      setLogEntries((previous) => [...previous, `${label} | ${message}`].slice(-12));
    },
    [startedAtMs]
  );

  const recordMetrics = useCallback((metrics: HojasEntregaPdfServerMetrics | null) => {
    if (metrics?.totalMs == null || metrics.hojas == null || metrics.hojas <= 0) return;
    const measured = metrics.totalMs / metrics.hojas;
    if (Number.isFinite(measured) && measured > 0) {
      setMsPerHoja((previous) => Math.round(previous * 0.7 + measured * 0.3));
    }
  }, []);

  useEffect(() => {
    if (!loading || startedAtMs === null) {
      setElapsedMs(0);
      return;
    }
    const refresh = () => setElapsedMs(Math.max(0, Date.now() - startedAtMs));
    refresh();
    const interval = window.setInterval(refresh, 1000);
    return () => window.clearInterval(interval);
  }, [loading, startedAtMs]);

  useEffect(() => {
    if (!loading) {
      lastPhase.current = null;
      return;
    }
    if (lastPhase.current === phase) return;
    lastPhase.current = phase;
    const message = phaseLog(phase, count);
    if (message) appendLog(message);
  }, [appendLog, loading, phase, count]);

  const label = useMemo(
    () =>
      buildPdfProgressLabel(loading, count, { phase, startedAtMs, elapsedMs, msPerHoja, logEntries }),
    [loading, count, phase, startedAtMs, elapsedMs, msPerHoja, logEntries]
  );

  return { loading, label, begin, finish, setPhase, appendLog, recordMetrics };
}
