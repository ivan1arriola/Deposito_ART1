// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { RegistroDraft } from "@/types/forms";
import { useRegistroDraftCloseGuard } from "@/app/components/modals/useRegistroDraftCloseGuard";

afterEach(cleanup);

const initial: RegistroDraft = {
  modo: "crear",
  registroId: null,
  ci: "",
  ciList: [],
  tipo: "ENTREGA",
  destinatarioTipo: "PERSONAL",
  recintoClase: "INTERNO",
  recintoNombre: "",
  recintoResponsableGrado: "",
  recintoResponsableNombre: "",
  recintoResponsableApellido: "",
  recintoResponsableCi: "",
  destinatarioExternoGrado: "",
  destinatarioExternoNombre: "",
  destinatarioExternoApellido: "",
  destinatarioExternoCi: "",
  destinatarioExternoUnidadDestino: "",
  incluirFueraDeHoja: false,
  fecha: "29/11/2026",
  comentarios: "",
  equipos: [{ equipoId: "", cantidad: "1" }],
};

function setup() {
  const onClose = vi.fn();
  const initialProps = { draft: initial, saving: false };
  const hook = renderHook(
    ({ draft, saving }) => useRegistroDraftCloseGuard(draft, saving, onClose),
    { initialProps }
  );
  return { ...hook, onClose };
}

describe("useRegistroDraftCloseGuard", () => {
  it("permite cerrar un borrador sin cambios", () => {
    const { result, onClose } = setup();
    act(() => result.current.requestClose());
    expect(onClose).toHaveBeenCalledOnce();
    expect(result.current.confirming).toBe(false);
  });

  it("protege cambios, permite seguir editando y descarta solo al confirmar", () => {
    const { result, rerender, onClose } = setup();
    rerender({ draft: { ...initial, comentarios: "Cambio" }, saving: false });
    act(() => result.current.requestClose());
    expect(result.current.confirming).toBe(true);
    expect(onClose).not.toHaveBeenCalled();
    act(() => result.current.cancel());
    expect(result.current.confirming).toBe(false);
    expect(onClose).not.toHaveBeenCalled();
    act(() => result.current.requestClose());
    act(() => result.current.discard());
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("detecta cambios en equipos y selección y permite cerrar tras revertir", () => {
    const { result, rerender, onClose } = setup();
    rerender({
      draft: { ...initial, equipos: [{ equipoId: "", cantidad: "2" }] },
      saving: false,
    });
    act(() => result.current.requestClose());
    expect(result.current.confirming).toBe(true);
    act(() => result.current.cancel());
    rerender({ draft: { ...initial, ciList: ["12345678"] }, saving: false });
    act(() => result.current.requestClose());
    expect(result.current.confirming).toBe(true);
    act(() => result.current.cancel());
    rerender({ draft: { ...initial }, saving: false });
    act(() => result.current.requestClose());
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("bloquea cierre y descarte durante el guardado", () => {
    const { result, rerender, onClose } = setup();
    rerender({ draft: { ...initial, comentarios: "Cambio" }, saving: true });
    act(() => result.current.requestClose());
    act(() => result.current.discard());
    expect(onClose).not.toHaveBeenCalled();
    expect(result.current.confirming).toBe(false);
  });
});
