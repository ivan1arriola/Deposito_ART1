import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  CurrentUser,
  RecordatorioConfig,
  RecordatorioTarea,
  SoldadoWidgetVariant,
} from "@/types/entities";
import { api } from "@/lib/api";
import { useRecordatoriosData } from "./useRecordatoriosData";
import { toast } from "@/app/components/shared";

const SOLDADO_WIDGET_VARIANT_STORAGE_KEY = "soldado-recordatorio-widget-variant";

type RecordatorioTaskInput = {
  titulo: string;
  nota: string;
  fechaLimite: string | null;
  prioridad: "NORMAL" | "URGENTE";
  usuarioId?: string;
};

type RecordatorioTaskUpdateInput = Partial<{
  titulo: string;
  nota: string;
  fechaLimite: string | null;
  prioridad: "NORMAL" | "URGENTE";
}> & {
  completada?: boolean;
};

function isSoldadoWidgetVariant(value: string | null): value is SoldadoWidgetVariant {
  return value === "CLASICO" || value === "TACTICO";
}

function getTodayKey() {
  const now = new Date();

  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate()
  ).padStart(2, "0")}`;
}

export function useRecordatorios(currentUser: CurrentUser | null | undefined) {
  const ownerId = currentUser?.accountType === "SISTEMA" ? currentUser.usuarioId : null;
  const { tasks, config, setConfig, loading, error, setError, load } =
    useRecordatoriosData(ownerId);
  const [saving, setSaving] = useState(false);
  const [soldadoWidgetVariant, setSoldadoWidgetVariant] = useState<SoldadoWidgetVariant>(() => {
    if (typeof window === "undefined") return "CLASICO";

    const stored = window.localStorage.getItem(SOLDADO_WIDGET_VARIANT_STORAGE_KEY);

    return isSoldadoWidgetVariant(stored) ? stored : "CLASICO";
  });

  const toastShownRef = useRef<string | null>(null);
  const create = useCallback(
    async (input: RecordatorioTaskInput) => {
      setSaving(true);
      setError(null);

      try {
        await api<RecordatorioTarea>("/api/tareas", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });

        await load();
      } catch (unknownError) {
        const message =
          unknownError instanceof Error ? unknownError.message : "No se pudo crear la tarea.";

        setError(message);
        toast.error(message);
      } finally {
        setSaving(false);
      }
    },
    [load, setError]
  );

  const update = useCallback(
    async (tareaId: string, input: RecordatorioTaskUpdateInput) => {
      setSaving(true);
      setError(null);

      try {
        await api<RecordatorioTarea>(`/api/tareas/${encodeURIComponent(tareaId)}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });

        await load();
      } catch (unknownError) {
        const message =
          unknownError instanceof Error ? unknownError.message : "No se pudo actualizar la tarea.";

        setError(message);
        toast.error(message);
      } finally {
        setSaving(false);
      }
    },
    [load, setError]
  );

  const remove = useCallback(
    async (tareaId: string) => {
      setSaving(true);
      setError(null);

      try {
        await api<{ ok: boolean }>(`/api/tareas/${encodeURIComponent(tareaId)}`, {
          method: "DELETE",
        });

        await load();
      } catch (unknownError) {
        const message =
          unknownError instanceof Error ? unknownError.message : "No se pudo eliminar la tarea.";

        setError(message);
        toast.error(message);
      } finally {
        setSaving(false);
      }
    },
    [load, setError]
  );

  const updateConfig = useCallback(
    async (mostrarMuneco: boolean) => {
      setSaving(true);
      setError(null);

      try {
        const result = await api<RecordatorioConfig>("/api/tareas/config", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mostrarMuneco }),
        });

        setConfig(result);
      } catch (unknownError) {
        const message =
          unknownError instanceof Error
            ? unknownError.message
            : "No se pudo actualizar la configuración del recordatorio.";

        setError(message);
        toast.error(message);
      } finally {
        setSaving(false);
      }
    },
    [setConfig, setError]
  );

  const toggleSoldadoWidgetVariant = useCallback(() => {
    setSoldadoWidgetVariant((current) => (current === "CLASICO" ? "TACTICO" : "CLASICO"));
  }, []);

  const pendingTasks = useMemo(() => tasks.filter((task) => !task.completada), [tasks]);

  const urgentPendingCount = useMemo(() => {
    const todayKey = getTodayKey();

    return pendingTasks.filter(
      (task) => task.prioridad === "URGENTE" || (task.fechaLimite && task.fechaLimite <= todayKey)
    ).length;
  }, [pendingTasks]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    window.localStorage.setItem(SOLDADO_WIDGET_VARIANT_STORAGE_KEY, soldadoWidgetVariant);
  }, [soldadoWidgetVariant]);

  useEffect(() => {
    toastShownRef.current = null;
  }, [ownerId]);

  useEffect(() => {
    if (!currentUser || loading) return;
    if (toastShownRef.current === currentUser.usuarioId) return;

    toastShownRef.current = currentUser.usuarioId;

    if (pendingTasks.length <= 0) return;

    if (urgentPendingCount > 0) {
      toast.error(`Tenes ${urgentPendingCount} tarea(s) urgente(s) en tu recordatorio.`);
      return;
    }

    toast.info(`Tenes ${pendingTasks.length} tarea(s) pendiente(s) en tu recordatorio.`);
  }, [currentUser, loading, pendingTasks.length, urgentPendingCount]);

  return {
    tasks,
    config,
    loading,
    saving,
    error,
    soldadoWidgetVariant,
    pendingTasks,
    urgentPendingCount,
    load,
    create,
    update,
    remove,
    updateConfig,
    toggleSoldadoWidgetVariant,
  };
}
