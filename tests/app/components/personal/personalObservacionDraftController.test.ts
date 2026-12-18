import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Dispatch, SetStateAction } from "react";
import { createPersonalObservacionDraftController } from "@/app/components/personal/observaciones/personalObservacionDraftController";
import type { PersonalObservacionDraft } from "@/app/types/home";
import type { Personal, PersonalObservacion } from "@/types/entities";

const load =
  vi.fn<Parameters<typeof createPersonalObservacionDraftController>[0]["loadObservaciones"]>();

const persona: Personal = {
  ci: "41000001",
  apellido1: "Prueba",
  apellido2: null,
  nombre1: "Ana",
  nombre2: null,
  telefonoContacto: null,
  esReingreso: false,
  fechaIngreso: null,
  fechaIngresoOriginal: null,
  rangoId: 1,
  bateriaId: null,
  rango: { rangoId: 1, abreviacion: "Sdo.", nombreCompleto: "Soldado", orden: 1 },
  bateria: null,
  tallas: [],
};
const observacion: PersonalObservacion = {
  observacionId: "observacion-prueba",
  ci: persona.ci,
  fecha: "2026-11-26",
  texto: "Texto sintético",
  createdAt: "2026-11-26T12:00:00.000Z",
};

function setup(canWrite = true) {
  let draft: PersonalObservacionDraft | null = null;
  const setPersonalObservacionDraft: Dispatch<SetStateAction<PersonalObservacionDraft | null>> = (
    value
  ) => {
    draft = typeof value === "function" ? value(draft) : value;
  };
  const setStatus = vi.fn();
  const controller = createPersonalObservacionDraftController({
    loadObservaciones: load,
    canWrite,
    setPersonalObservacionDraft,
    setStatus,
  });
  return { ...controller, setStatus, setPersonalObservacionDraft, draft: () => draft };
}

describe("Borrador de observaciones de personal", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it.each([
    ["", "", "Selecciona la fecha de la observación."],
    ["31/02/2000", "", "La fecha de la observación debe estar en formato DD/MM/AAAA."],
    ["07/01/2090", "", "La fecha de la observación no puede ser futura."],
    ["29/02/2000", "  ", "Ingresa el texto de la observación."],
    ["29/02/2000", "  Texto sintético  ", null],
  ])(
    "valida la fecha %s antes del texto sin mutar el borrador ni consultar la API",
    (fecha, texto, expected) => {
      const x = setup();
      expect(x.validatePersonalObservacionForm({ fecha, texto })).toBe(expected);
      expect(x.draft()).toBeNull();
      expect(load).not.toHaveBeenCalled();
      expect(x.setStatus).not.toHaveBeenCalled();
    }
  );

  it("mantiene cerrado el borrador y no lee si el rol no puede escribir", async () => {
    const x = setup(false);
    await x.openPersonalObservacion(persona);
    expect(x.setStatus).toHaveBeenCalledWith("No tienes permisos para registrar observaciones.");
    expect(load).not.toHaveBeenCalled();
    expect(x.draft()).toBeNull();
  });

  it("abre y recarga, elige la observación, y limpia la edición sin perder el listado", async () => {
    const x = setup();
    x.resetPersonalObservacionForm();
    x.editPersonalObservacion(observacion);
    expect(x.draft()).toBeNull();
    load.mockResolvedValue([observacion]);
    const opened = x.openPersonalObservacion(persona);
    expect(x.draft()).toMatchObject({ ci: persona.ci, loading: true, observaciones: [] });
    await opened;
    expect(x.draft()).toMatchObject({ loading: false, observaciones: [observacion] });
    x.editPersonalObservacion(observacion);
    expect(x.draft()).toMatchObject({
      observacionId: observacion.observacionId,
      fecha: "26/11/2026",
      texto: observacion.texto,
    });
    x.resetPersonalObservacionForm();
    expect(x.draft()).toMatchObject({
      observacionId: null,
      texto: "",
      observaciones: [observacion],
    });
  });

  it("no repone un borrador que se cerró mientras la lectura estaba pendiente", async () => {
    const x = setup();
    const pending = Promise.withResolvers<PersonalObservacion[]>();
    load.mockReturnValue(pending.promise);
    const opened = x.openPersonalObservacion(persona);
    x.setPersonalObservacionDraft(null);
    pending.resolve([observacion]);
    await opened;
    expect(x.draft()).toBeNull();
  });

  it("informa fallos y conserva el mensaje del borrador activo", async () => {
    const x = setup();
    load.mockImplementation(async (_ci, callbacks) => {
      callbacks.onError?.("Sin conexión sintética.");
      throw new Error("Sin conexión sintética.");
    });
    await x.openPersonalObservacion(persona);
    expect(x.setStatus).toHaveBeenCalledWith("Sin conexión sintética.");
    expect(x.draft()).toMatchObject({
      loading: false,
      observaciones: [],
      error: "Sin conexión sintética.",
    });
    load.mockRejectedValue("Fallo no tipado");
    await x.openPersonalObservacion(persona);
    expect(x.draft()?.error).toBe("No se pudieron cargar las observaciones.");
  });
});
