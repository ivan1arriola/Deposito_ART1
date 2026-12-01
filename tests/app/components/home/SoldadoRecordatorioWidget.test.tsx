// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SoldadoRecordatorioWidget } from "@/app/components/home/SoldadoRecordatorioWidget";
import { renderSoldadoRecordatorioWidget } from "@/app/components/home/SoldadoRecordatorioWidgetStrategyImpl";
import type { SoldadoRecordatorioWidgetRenderContext } from "@/app/components/home/SoldadoRecordatorioWidgetStrategy";
import type { RecordatorioTarea } from "@/types/entities";
import { ReminderTaskList } from "@/app/components/home/soldado-widget/ReminderTaskList";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function setWidth(width: number) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => {
      let matches = false;
      if (query.includes("max-width: 899.95px")) {
        matches = width <= 899.95;
      } else if (query.includes("max-width: 599.95px")) {
        matches = width <= 599.95;
      } else if (query.includes("min-width: 1536px")) {
        matches = width >= 1536;
      } else if (query.includes("min-width: 1200px")) {
        matches = width >= 1200;
      } else if (query.includes("min-width: 900px")) {
        matches = width >= 900;
      }
      return {
        matches,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      };
    }),
  });
}

const sampleTasks: RecordatorioTarea[] = [
  {
    tareaId: "t-1",
    usuarioId: "u-1",
    titulo: "Controlar stock crítico",
    nota: "Revisar cascos",
    fechaLimite: "2026-11-27",
    prioridad: "URGENTE",
    completada: false,
    createdAt: "2026-11-20T10:00:00.000Z",
    updatedAt: "2026-11-20T10:00:00.000Z",
  },
  {
    tareaId: "t-2",
    usuarioId: "u-1",
    titulo: "Archivar planilla",
    nota: "",
    fechaLimite: null,
    prioridad: "NORMAL",
    completada: true,
    createdAt: "2026-11-19T10:00:00.000Z",
    updatedAt: "2026-11-21T10:00:00.000Z",
  },
];

describe("Listado de recordatorios", () => {
  it("preserva carga, mensajes vacíos, límites por dispositivo y reapertura", () => {
    const onToggleTask = vi.fn();
    const tasks = Array.from({ length: 9 }, (_, index) => ({
      ...sampleTasks[1],
      tareaId: String(index),
      titulo: `Tarea ${index}`,
    }));
    const props = { todayKey: "2026-11-30", onToggleTask };
    const { rerender } = render(
      <ReminderTaskList {...props} tasks={tasks} filter="HECHAS" loading isMobile={false} />
    );
    expect(screen.getByText("Cargando tareas...")).toBeTruthy();
    expect(screen.queryByText("Tarea 0")).toBeNull();

    rerender(
      <ReminderTaskList {...props} tasks={[]} filter="URGENTES" loading={false} isMobile={false} />
    );
    expect(screen.getByText("No hay tareas urgentes.")).toBeTruthy();

    rerender(
      <ReminderTaskList {...props} tasks={tasks} filter="HECHAS" loading={false} isMobile={false} />
    );
    expect(screen.getAllByRole("button", { name: "Reabrir" })).toHaveLength(6);
    expect(screen.getByText("Mostrando 6 de 9. Ver el resto en Config.")).toBeTruthy();
    fireEvent.click(screen.getAllByRole("button", { name: "Reabrir" })[0]);
    expect(onToggleTask).toHaveBeenCalledWith("0", false);

    rerender(
      <ReminderTaskList {...props} tasks={tasks} filter="HECHAS" loading={false} isMobile />
    );
    expect(screen.getAllByRole("button", { name: "Reabrir" })).toHaveLength(8);
    expect(screen.getByText("Mostrando 8 de 9. Ver el resto en Config.")).toBeTruthy();
  });
});

describe("SoldadoRecordatorioWidget sin MUI", () => {
  it("preserva los umbrales de 600, 900, 1200 y 1536 px para el tamaño del avatar", () => {
    const cases = [
      { width: 599, expectedSize: "82px" },
      { width: 600, expectedSize: "96px" },
      { width: 900, expectedSize: "108px" },
      { width: 1200, expectedSize: "120px" },
      { width: 1536, expectedSize: "132px" },
    ];

    for (const testCase of cases) {
      setWidth(testCase.width);
      const { container, unmount } = render(
        <SoldadoRecordatorioWidget
          tasks={sampleTasks}
          loading={false}
          saving={false}
          displayName="Juan Pérez"
          onCreateTask={vi.fn()}
          onToggleTask={vi.fn()}
          onOpenConfig={vi.fn()}
        />
      );
      const avatar = container.querySelector<HTMLElement>("span.soldier-avatar");
      expect(avatar?.style.width).toBe(testCase.expectedSize);
      unmount();
    }
  });

  it("abre controles en escritorio, filtra tareas, permite carga rápida y alterna estado", async () => {
    setWidth(1280);
    const onCreateTask = vi.fn().mockResolvedValue(undefined);
    const onToggleTask = vi.fn().mockResolvedValue(undefined);

    render(
      <SoldadoRecordatorioWidget
        tasks={sampleTasks}
        loading={false}
        saving={false}
        displayName="Juan Pérez"
        onCreateTask={onCreateTask}
        onToggleTask={onToggleTask}
        onOpenConfig={vi.fn()}
      />
    );

    const soldierBtn = screen.getByRole("button", { name: "Recordatorios del soldado" });
    fireEvent.click(soldierBtn);
    expect(soldierBtn.getAttribute("aria-expanded")).toBe("true");

    fireEvent.click(screen.getByRole("button", { name: /1 urgente\(s\)/i }));
    expect(screen.getByText("Controlar stock crítico")).toBeTruthy();
    const pending = screen.getByRole("button", { name: "Pendientes (1)" });
    expect(pending.getAttribute("aria-pressed")).toBe("true");
    expect(pending.classList.contains("min-h-11")).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "Hechas (1)" }));
    expect(screen.getByText("Archivar planilla")).toBeTruthy();
    expect(pending.getAttribute("aria-pressed")).toBe("false");
    expect(screen.getByRole("button", { name: "Hechas (1)" }).getAttribute("aria-pressed")).toBe(
      "true"
    );

    fireEvent.click(screen.getByRole("button", { name: "Pendientes (1)" }));
    fireEvent.click(screen.getByRole("button", { name: "Hecha" }));
    expect(onToggleTask).toHaveBeenCalledWith("t-1", true);

    fireEvent.click(screen.getByRole("button", { name: "Nueva tarea rapida" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Título de tarea" }), {
      target: { value: "Verificar extintores" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Guardar tarea" }));

    await waitFor(() => {
      expect(onCreateTask).toHaveBeenCalledWith({
        titulo: "Verificar extintores",
        nota: "",
        fechaLimite: null,
        prioridad: "NORMAL",
      });
    });
  });

  it("conserva el borrador al cancelar y reabrir, y permite guardar la prioridad y la fecha", async () => {
    setWidth(1280);
    const onCreateTask = vi.fn().mockResolvedValue(undefined);
    render(
      <SoldadoRecordatorioWidget
        tasks={sampleTasks}
        loading={false}
        saving={false}
        onCreateTask={onCreateTask}
        onToggleTask={vi.fn()}
        onOpenConfig={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Recordatorios del soldado" }));
    fireEvent.click(screen.getByRole("button", { name: /1 urgente\(s\)/i }));
    fireEvent.click(screen.getByRole("button", { name: "Nueva tarea rapida" }));

    const title = screen.getByRole<HTMLInputElement>("textbox", { name: "Título de tarea" });
    const note = screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Nota breve" });
    const date = screen.getByLabelText<HTMLInputElement>("Fecha límite");
    const priority = screen.getByRole<HTMLSelectElement>("combobox", {
      name: "Prioridad de tarea",
    });
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Guardar tarea" }).disabled).toBe(
      true
    );

    fireEvent.change(title, { target: { value: "  Revisar equipos  " } });
    fireEvent.change(note, { target: { value: "  Verificar cantidad  " } });
    fireEvent.click(screen.getByRole("button", { name: "Hoy" }));
    expect(date.value).not.toBe("");
    fireEvent.click(screen.getByRole("button", { name: "Manana" }));
    fireEvent.click(screen.getByRole("button", { name: "+7 dias" }));
    fireEvent.click(screen.getByRole("button", { name: "Sin fecha" }));
    expect(date.value).toBe("");
    fireEvent.change(date, { target: { value: "2027-01-15" } });
    fireEvent.change(priority, { target: { value: "URGENTE" } });

    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    fireEvent.click(screen.getByRole("button", { name: "Nueva tarea rapida" }));
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Título de tarea" }).value).toBe(
      "  Revisar equipos  "
    );
    fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));

    fireEvent.click(screen.getByRole("button", { name: "Recordatorios del soldado" }));
    fireEvent.click(screen.getByRole("button", { name: /1 urgente\(s\)/i }));
    fireEvent.click(screen.getByRole("button", { name: "Nueva tarea rapida" }));
    expect(screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Nota breve" }).value).toBe(
      "  Verificar cantidad  "
    );
    expect(screen.getByLabelText<HTMLInputElement>("Fecha límite").value).toBe("2027-01-15");
    fireEvent.click(screen.getByRole("button", { name: "Guardar tarea" }));

    await waitFor(() => {
      expect(onCreateTask).toHaveBeenCalledWith({
        titulo: "Revisar equipos",
        nota: "Verificar cantidad",
        fechaLimite: "2027-01-15",
        prioridad: "URGENTE",
      });
    });
    await waitFor(() => {
      expect(screen.queryByRole("textbox", { name: "Título de tarea" })).toBeNull();
    });
    fireEvent.click(screen.getByRole("button", { name: "Nueva tarea rapida" }));
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Título de tarea" }).value).toBe(
      ""
    );
  });

  it("en móvil (< 600px) abre el panel como diálogo inferior accesible y cierra con Escape", async () => {
    setWidth(390);
    render(
      <SoldadoRecordatorioWidget
        tasks={sampleTasks}
        loading={false}
        saving={false}
        displayName="Juan Pérez"
        onCreateTask={vi.fn()}
        onToggleTask={vi.fn()}
        onOpenConfig={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Recordatorios del soldado" }));
    fireEvent.click(screen.getByRole("button", { name: /1 urgente\(s\)/i }));

    const dialog = await screen.findByRole("dialog", { name: "Recordatorios" });
    expect(dialog).toBeTruthy();
    expect(dialog.classList.contains("bg-military-surface")).toBe(true);
    expect(dialog.classList.contains("overscroll-contain")).toBe(true);

    fireEvent.keyDown(dialog, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: "Recordatorios" })).toBeNull();
    });
  });

  it("permite mover el widget con flechas del teclado sin arrastre (WCAG 2.5.7)", () => {
    setWidth(1280);
    window.localStorage.removeItem("soldado-recordatorio-widget-corner");
    const { container } = render(
      <SoldadoRecordatorioWidget
        tasks={sampleTasks}
        loading={false}
        saving={false}
        displayName="Juan Pérez"
        onCreateTask={vi.fn()}
        onToggleTask={vi.fn()}
        onOpenConfig={vi.fn()}
      />
    );
    const button = screen.getByRole("button", { name: "Recordatorios del soldado" });
    const widget = container.firstElementChild as HTMLElement;
    expect(widget.style.bottom).not.toBe("");
    expect(widget.style.left).not.toBe("");

    fireEvent.keyDown(button, { key: "a" });
    expect(widget.style.bottom).not.toBe("");
    fireEvent.keyDown(button, { key: "ArrowUp" });
    expect(widget.style.top).not.toBe("");
    fireEvent.keyDown(button, { key: "ArrowRight" });
    expect(widget.style.right).not.toBe("");
    expect(window.localStorage.getItem("soldado-recordatorio-widget-corner")).toBe("TOP_RIGHT");
    fireEvent.keyDown(button, { key: "ArrowDown" });
    expect(window.localStorage.getItem("soldado-recordatorio-widget-corner")).toBe("BOTTOM_RIGHT");
  });

  it("desactiva la transición de posición con prefers-reduced-motion", () => {
    setWidth(1280);
    const base = window.matchMedia;
    window.matchMedia = ((query: string) =>
      query.includes("prefers-reduced-motion")
        ? { ...base(query), matches: true }
        : base(query)) as typeof window.matchMedia;
    const { container } = render(
      <SoldadoRecordatorioWidget
        tasks={sampleTasks}
        loading={false}
        saving={false}
        displayName="Juan Pérez"
        onCreateTask={vi.fn()}
        onToggleTask={vi.fn()}
        onOpenConfig={vi.fn()}
      />
    );
    expect((container.firstElementChild as HTMLElement).style.transition).toBe("none");
  });
});

describe("Presentación de recordatorios en el AppShell", () => {
  it("oculta el avatar en móvil y conserva preferencias y escritorio", () => {
    const context: SoldadoRecordatorioWidgetRenderContext = {
      activeView: "personal",
      config: { mostrarMuneco: true },
      tasks: sampleTasks,
      loading: false,
      saving: false,
      displayName: "Usuario",
      soldadoVariant: "CLASICO",
      onCreateTask: vi.fn(),
      onToggleTask: vi.fn(),
      onOpenConfig: vi.fn(),
    };
    setWidth(390);
    const { rerender } = render(renderSoldadoRecordatorioWidget(context));
    expect(screen.queryByRole("button", { name: "Recordatorios del soldado" })).toBeNull();

    setWidth(1280);
    rerender(renderSoldadoRecordatorioWidget(context));
    expect(screen.getByRole("button", { name: "Recordatorios del soldado" })).toBeTruthy();

    rerender(renderSoldadoRecordatorioWidget({ ...context, activeView: "recordatorios" }));
    expect(screen.queryByRole("button", { name: "Recordatorios del soldado" })).toBeNull();

    rerender(renderSoldadoRecordatorioWidget({ ...context, config: { mostrarMuneco: false } }));
    expect(screen.queryByRole("button", { name: "Recordatorios del soldado" })).toBeNull();
  });
});
