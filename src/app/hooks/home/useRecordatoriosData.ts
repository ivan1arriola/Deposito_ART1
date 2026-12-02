import { useCallback, useEffect, useState } from "react";
import type { RecordatorioConfig, RecordatorioTarea } from "@/types/entities";
import { api } from "@/lib/api";
import { isAbortError } from "@/lib/isAbortError";
import { useLatestRequest } from "./useLatestRequest";

export function useRecordatoriosData(ownerId: string | null) {
  const [tasks, setTasks] = useState<RecordatorioTarea[]>([]);
  const [config, setConfig] = useState<RecordatorioConfig>({ mostrarMuneco: true });
  const [loadedOwner, setLoadedOwner] = useState(ownerId);
  const [loading, setLoading] = useState(Boolean(ownerId));
  const [error, setError] = useState<string | null>(null);
  const { begin, cancel, isCurrent } = useLatestRequest();

  if (loadedOwner !== ownerId) {
    setLoadedOwner(ownerId);
    setTasks([]);
    setConfig({ mostrarMuneco: true });
    setError(null);
    setLoading(Boolean(ownerId));
  }

  const read = useCallback(() => {
    const { requestId, controller } = begin();
    const { signal } = controller;
    return Promise.all([
      api<RecordatorioTarea[]>("/api/tareas", { signal }),
      api<RecordatorioConfig>("/api/tareas/config", { signal }),
    ]).then(
      ([nextTasks, nextConfig]) => {
        if (!isCurrent(requestId, signal)) return;
        setTasks(nextTasks);
        setConfig(nextConfig);
        setLoading(false);
      },
      (reason: unknown) => {
        if (!isCurrent(requestId, signal)) return;
        setLoading(false);
        if (isAbortError(reason)) return;
        setError(
          reason instanceof Error ? reason.message : "No se pudieron cargar los recordatorios."
        );
      }
    );
  }, [begin, isCurrent]);

  const load = useCallback(async () => {
    if (!ownerId) return;
    setLoading(true);
    setError(null);
    await read();
  }, [ownerId, read]);

  useEffect(() => {
    if (!ownerId) {
      cancel();
      return;
    }
    void read();
    return cancel;
  }, [ownerId, read, cancel]);

  return { tasks, config, setConfig, loading, error, setError, load };
}
