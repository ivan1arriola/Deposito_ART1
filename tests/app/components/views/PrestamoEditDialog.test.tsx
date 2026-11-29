// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { OperationalDialog } from "@/app/components/modals/OperationalDialog";
import { DialogTitle } from "@/components/ui/Dialog";
import { PrestamoEditDialog } from "@/app/components/views/prestamos/PrestamoEditDialog";
import { changePrestamoEditClass } from "@/app/components/views/prestamos/changePrestamoEditClass";
import type { PrestamoEditDraft } from "@/app/components/views/prestamos/PrestamoEditDraft";

afterEach(cleanup);

const draft: PrestamoEditDraft = {
  prestamo: {
    prestamoId: "1",
    reciboNumero: "P-1",
    estado: "PENDIENTE",
  } as PrestamoEditDraft["prestamo"],
  clasePrestamo: "EXTERNO",
  destinatarioTipo: "PERSONAL",
  destinatarioCi: "12345678",
  destinatarioExternoGrado: "Tte.",
  destinatarioExternoNombre: "Ana",
  destinatarioExternoApellido: "Pérez",
  destinatarioExternoCi: "12345678",
  destinatarioExternoUnidadDestino: "Unidad",
  fechaPrestamo: "29/11/2026",
  fechaEstimadaDevolucionTexto: "",
  fechaDevolucion: "",
  comentarios: "",
  motivo: "",
  equipos: [],
};

function Harness({ saving = false, error = null }: { saving?: boolean; error?: string | null }) {
  const [detail, setDetail] = useState(true);
  const [edit, setEdit] = useState<PrestamoEditDraft | null>(null);
  return (
    <>
      {detail ? (
        <OperationalDialog description="Detalle" onClose={() => setDetail(false)}>
          <DialogTitle>Detalle del préstamo</DialogTitle>
          <button onClick={() => setEdit(draft)}>Editar</button>
        </OperationalDialog>
      ) : null}
      {edit ? (
        <PrestamoEditDialog
          draft={edit}
          destinatarioOptions={[]}
          maxDate="29/11/2026"
          saving={saving}
          error={error}
          setDraft={setEdit}
          onClose={() => setEdit(null)}
          onSubmit={vi.fn()}
        />
      ) : null}
    </>
  );
}

describe("PrestamoEditDialog", () => {
  it("conserva la transición de clase y limpieza de destinatario", () => {
    const external = changePrestamoEditClass(draft, "EXTERNO");
    expect(external.destinatarioCi).toBe("");
    expect(external.destinatarioExternoNombre).toBe("Ana");
    for (const clase of ["INTERNO", "PENDIENTE"] as const) {
      const next = changePrestamoEditClass(draft, clase);
      expect(next.destinatarioCi).toBe("");
      expect(next.destinatarioExternoNombre).toBe("");
      expect(next.destinatarioExternoUnidadDestino).toBe("");
      expect(next.equipos).toBe(draft.equipos);
    }
  });

  it("abre edición sobre detalle y restaura el foco al cancelar", async () => {
    render(<Harness />);
    const edit = screen.getByRole("button", { name: "Editar" });
    edit.focus();
    fireEvent.click(edit);
    const dialog = screen.getByRole("dialog", { name: "Editar préstamo (admin)" });
    expect(dialog.contains(document.activeElement)).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.queryByRole("dialog", { name: "Editar préstamo (admin)" })).toBeNull();
    expect(await screen.findByRole("dialog", { name: "Detalle del préstamo" })).toBeTruthy();
    await waitFor(() => expect(document.activeElement).toBe(edit));
  });

  it("comunica el error de guardado mediante el estado compartido", () => {
    render(<Harness error="No se pudo guardar." />);
    fireEvent.click(screen.getByRole("button", { name: "Editar" }));
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toBe("No se pudo guardar.");
    expect(alert.classList.contains("bg-status-error-soft")).toBe(true);
    expect(alert.classList.contains("text-ui-base")).toBe(true);
  });

  it("bloquea cierre y envío durante guardado", () => {
    render(<Harness saving />);
    fireEvent.click(screen.getByRole("button", { name: "Editar" }));
    const dialog = screen.getByRole("dialog", { name: "Editar préstamo (admin)" });
    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(screen.getByRole("dialog", { name: "Editar préstamo (admin)" })).toBeTruthy();
    const cancel = screen.getByRole("button", { name: "Cancelar" }) as HTMLButtonElement;
    const save = screen.getByRole("button", { name: "Guardando..." }) as HTMLButtonElement;
    expect(cancel.disabled).toBe(true);
    expect(save.disabled).toBe(true);
  });
});
