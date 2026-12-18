import type { Dispatch, SetStateAction } from "react";
import type { PersonalObservacionDraft } from "@/app/types/home";
import {
  formatDateOnlyForDisplay,
  isDateInputAfterToday,
  parseDateInput,
} from "@/lib/date-helpers";
import { getTodayDateInput } from "@/lib/form-mappers";
import { apellidosLabel, nombresLabel } from "@/lib/formatters";
import type { Personal, PersonalObservacion } from "@/types/entities";

function validatePersonalObservacionForm({
  fecha,
  texto,
}: Pick<PersonalObservacionDraft, "fecha" | "texto">) {
  if (!fecha) return "Selecciona la fecha de la observación.";
  if (!parseDateInput(fecha).valid)
    return "La fecha de la observación debe estar en formato DD/MM/AAAA.";
  if (isDateInputAfterToday(fecha)) return "La fecha de la observación no puede ser futura.";
  if (!texto.trim()) return "Ingresa el texto de la observación.";
  return null;
}

type Options = {
  loadObservaciones: (
    ci: string,
    callbacks: { onError: (message: string) => void }
  ) => Promise<unknown>;
  canWrite: boolean;
  setPersonalObservacionDraft: Dispatch<SetStateAction<PersonalObservacionDraft | null>>;
  setStatus: (message: string) => void;
};

export function createPersonalObservacionDraftController({
  loadObservaciones,
  canWrite,
  setPersonalObservacionDraft,
  setStatus,
}: Options) {
  async function refreshPersonalObservaciones(ci: string) {
    const observaciones = await loadObservaciones(ci, {
      onError: (message) => setStatus(message),
    });
    return observaciones as PersonalObservacion[];
  }

  async function openPersonalObservacion(persona: Personal) {
    if (!canWrite) {
      setStatus("No tienes permisos para registrar observaciones.");
      return;
    }

    const nombre = `${apellidosLabel(persona)}, ${nombresLabel(persona)}`;
    setPersonalObservacionDraft({
      ci: persona.ci,
      nombre,
      observacionId: null,
      fecha: getTodayDateInput(),
      texto: "",
      observaciones: [],
      loading: true,
      error: null,
    });

    try {
      const observaciones = await refreshPersonalObservaciones(persona.ci);
      setPersonalObservacionDraft((prev) =>
        prev && prev.ci === persona.ci
          ? {
              ...prev,
              observaciones,
              loading: false,
              error: null,
            }
          : prev
      );
    } catch (error: unknown) {
      setPersonalObservacionDraft((prev) =>
        prev && prev.ci === persona.ci
          ? {
              ...prev,
              observaciones: [],
              loading: false,
              error:
                error instanceof Error ? error.message : "No se pudieron cargar las observaciones.",
            }
          : prev
      );
    }
  }

  function resetPersonalObservacionForm() {
    setPersonalObservacionDraft((prev) =>
      prev
        ? {
            ...prev,
            observacionId: null,
            fecha: getTodayDateInput(),
            texto: "",
            error: null,
          }
        : prev
    );
  }

  function editPersonalObservacion(observacion: PersonalObservacion) {
    setPersonalObservacionDraft((prev) =>
      prev
        ? {
            ...prev,
            observacionId: observacion.observacionId,
            fecha: formatDateOnlyForDisplay(observacion.fecha),
            texto: observacion.texto,
            error: null,
          }
        : prev
    );
  }

  return {
    validatePersonalObservacionForm,
    refreshPersonalObservaciones,
    openPersonalObservacion,
    resetPersonalObservacionForm,
    editPersonalObservacion,
  };
}
