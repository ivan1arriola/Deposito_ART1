// @vitest-environment jsdom

import { useState } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ConfirmDialogModal } from "@/app/components/modals/ConfirmDialog";
import { PersonalActions } from "@/app/components/personal/PersonalActions";
import {
  ActionMenu,
  Badge,
  Card,
  LoadingOverlay,
  PaginationControls,
  SmallActionButton,
} from "@/app/components/shared";
import { LoadingBootStatus } from "@/app/components/shared/LoadingBootStatus";
import type { ConfirmDialogState } from "@/types/views";

afterEach(cleanup);

function PersonalDeleteFlowHarness() {
  const [dialog, setDialog] = useState<ConfirmDialogState | null>(null);

  return (
    <div>
      <PersonalActions
        canWrite={true}
        editing={false}
        tallasOpen={false}
        personLabel="Pérez, Juan"
        onToggleEdit={vi.fn()}
        onDelete={() =>
          setDialog({
            title: "Eliminar subalterno",
            message: "¿Confirmar baja?",
            confirmText: "Eliminar",
            cancelText: "Cancelar",
            tone: "danger",
            onConfirm: async () => undefined,
          })
        }
        onToggleTallas={vi.fn()}
        onEntrega={vi.fn()}
        onDevolucion={vi.fn()}
        onObservacion={vi.fn()}
        onViewMoves={vi.fn()}
        onOpenProfile={vi.fn()}
        onOpenSheet={vi.fn()}
      />
      <ConfirmDialogModal
        dialog={dialog}
        busy={false}
        onClose={() => setDialog(null)}
        onConfirm={vi.fn()}
      />
    </div>
  );
}

describe("Controles compartidos sin MUI", () => {
  it("renderiza PaginationControls con tamaños configurables y etiquetas ARIA en español", () => {
    const onPageChange = vi.fn();
    const onPageSizeChange = vi.fn();

    render(
      <PaginationControls
        page={2}
        pageSize={10}
        totalItems={45}
        itemLabel="registro"
        pageSizeOptions={[10, 25, 50]}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    );

    expect(screen.getByText("Mostrando 11 a 20 de 45 registros").className).toContain(
      "text-ui-base"
    );
    const pageSize = screen.getByRole("combobox", { name: "Elementos por página (registro)" });
    expect(pageSize.className).toContain("min-h-11");
    expect(pageSize.className).toContain("border-military-control-border");
    const currentPage = screen.getByRole("button", { name: "Página 2, actual" });
    expect(currentPage.getAttribute("aria-current")).toBe("page");

    fireEvent.click(screen.getByRole("button", { name: "Página siguiente" }));
    expect(onPageChange).toHaveBeenCalledWith(3);

    fireEvent.change(screen.getByRole("combobox", { name: "Elementos por página (registro)" }), {
      target: { value: "25" },
    });
    expect(onPageSizeChange).toHaveBeenCalledWith(25);
  });

  it("soporta ActionMenu con acción única y con menú desplegable múltiple", () => {
    const singleAction = vi.fn();
    const editAction = vi.fn();
    const deleteAction = vi.fn();

    render(
      <div>
        <ActionMenu
          actions={[
            { label: "Editar único", icon: "edit", tone: "primary", onClick: singleAction },
          ]}
        />
        <ActionMenu
          buttonLabel="Acciones"
          actions={[
            { label: "Editar equipo", icon: "edit", tone: "primary", onClick: editAction },
            { label: "Eliminar equipo", icon: "trash", tone: "danger", onClick: deleteAction },
          ]}
        />
      </div>
    );

    fireEvent.click(screen.getByRole("button", { name: "Editar único" }));
    expect(singleAction).toHaveBeenCalledOnce();

    fireEvent.click(screen.getByRole("button", { name: "Acciones" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Editar equipo" }));
    expect(editAction).toHaveBeenCalledOnce();
  });

  it("cierra el menú de Personal al abrir ConfirmDialog y devuelve el foco al disparador al cancelar", async () => {
    render(<PersonalDeleteFlowHarness />);

    const trigger = screen.getByRole("button", { name: "Más acciones para Pérez, Juan" });
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");

    fireEvent.click(screen.getByRole("menuitem", { name: "Borrar" }));
    expect(screen.queryByRole("menuitem", { name: "Borrar" })).toBeNull();
    expect(screen.getByRole("alertdialog")).toBeTruthy();

    const cancelButton = screen.getByRole("button", { name: "Cancelar" });
    await waitFor(() => {
      expect(document.activeElement).toBe(cancelButton);
    });

    fireEvent.click(cancelButton);
    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).toBeNull();
      expect(document.activeElement).toBe(trigger);
    });
  });

  it("conserva variantes de Card y Badge con tokens semánticos y texto flexible", () => {
    render(
      <div>
        <Card variant="default">Superficie normal</Card>
        <Card variant="outlined" padding="none">
          Superficie delimitada
        </Card>
        <Card variant="elevated" hover>
          Superficie elevada
        </Card>
        <Badge>Neutral</Badge>
        <Badge variant="success" size="sm">
          Activo
        </Badge>
        <Badge variant="error">Error</Badge>
        <Badge variant="warning">Pendiente de selección</Badge>
        <Badge variant="info" size="lg">
          Información
        </Badge>
      </div>
    );

    expect(screen.getByText("Superficie normal").classList.contains("bg-military-surface")).toBe(
      true
    );
    expect(screen.getByText("Superficie delimitada").className).toContain("border-2");
    expect(screen.getByText("Superficie delimitada").className).toContain("p-0");
    expect(screen.getByText("Superficie elevada").className).toContain(
      "motion-reduce:transition-none"
    );
    expect(screen.getByText("Neutral").parentElement?.className).toContain("bg-military-subtle");
    expect(screen.getByText("Activo").parentElement?.className).toContain("text-status-success");
    expect(screen.getByText("Error").parentElement?.className).toContain("text-status-error");
    const pending = screen.getByText("Pendiente de selección");
    expect(pending.className).toContain("break-words");
    expect(pending.className).not.toContain("truncate");
    expect(pending.parentElement?.className).toContain("text-status-warning");
    expect(pending.parentElement?.className).toContain("text-ui-aux");
    expect(screen.getByText("Información").parentElement?.className).toContain("text-status-info");
  });

  it("adapta las acciones pequeñas al botón canónico sin alterar eventos ni iconos", () => {
    const onClick = vi.fn();
    render(
      <>
        <SmallActionButton text="Editar" tone="edit" onClick={onClick} />
        <SmallActionButton text="Borrar" tone="delete" onClick={onClick} />
        <SmallActionButton text="Guardar" tone="ok" onClick={onClick} />
        <SmallActionButton text="Cancelar" tone="neutral" onClick={onClick} />
        <SmallActionButton
          text="Acción alternativa"
          tone="neutral"
          icon="check"
          className="custom-action"
          onClick={onClick}
        />
      </>
    );

    const expected = [
      ["Editar", "bg-military-surface", "lucide-pencil"],
      ["Borrar", "bg-status-error", "lucide-trash-2"],
      ["Guardar", "bg-military-action", "lucide-check"],
      ["Cancelar", "bg-military-surface", "lucide-x"],
      ["Acción alternativa", "bg-military-surface", "lucide-check"],
    ];

    for (const [name, variant, icon] of expected) {
      const button = screen.getByRole("button", { name });
      expect(button.getAttribute("type")).toBe("button");
      expect(button.classList.contains("min-h-11")).toBe(true);
      expect(button.classList.contains("text-ui-base")).toBe(true);
      expect(button.classList.contains("focus-visible:outline-military-focus")).toBe(true);
      expect(button.classList.contains(variant)).toBe(true);
      expect(button.querySelector(`svg.${icon}`)?.getAttribute("aria-hidden")).toBe("true");
      fireEvent.click(button);
    }

    expect(screen.getByRole("button", { name: "Acción alternativa" }).className).toContain(
      "custom-action"
    );
    expect(onClick).toHaveBeenCalledTimes(expected.length);
  });

  it("renderiza Card, Badge, SmallActionButton, LoadingOverlay y LoadingBootStatus", () => {
    const onClick = vi.fn();
    render(
      <div>
        <Card variant="elevated" hover>
          <Badge variant="success" size="sm">
            Activo
          </Badge>
          <SmallActionButton text="Guardar" tone="ok" onClick={onClick} />
        </Card>
        <LoadingBootStatus />
        <LoadingOverlay visible={true} label="Procesando datos..." />
      </div>
    );

    expect(screen.getByText("Activo")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.getByText("Procesando datos...")).toBeTruthy();
  });
});
