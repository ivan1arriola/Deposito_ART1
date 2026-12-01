// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BateriaCreateView } from "@/app/components/views/BateriaCreateView";
import { RangoCreateView } from "@/app/components/views/RangoCreateView";
import { ArticuloCreateView } from "@/app/components/views/ArticuloCreateView";
import { CatalogCreateLayout } from "@/components/forms/CatalogCreateLayout";
import { Button } from "@/components/ui/Button";

afterEach(cleanup);

describe("formularios compartidos de catálogo", () => {
  it("conserva las acciones y los cambios de batería", () => {
    const onCreate = vi.fn();
    const onBack = vi.fn();
    const onNombreChange = vi.fn();
    render(
      <BateriaCreateView
        nombre="Batería A"
        orden="1"
        saving={false}
        suggestedOrder={2}
        onBack={onBack}
        onCreate={onCreate}
        onNombreChange={onNombreChange}
        onOrdenChange={vi.fn()}
      />
    );
    fireEvent.change(screen.getByLabelText("Nombre de la batería *"), {
      target: { value: "Batería B" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Registrar batería" }));
    fireEvent.click(screen.getByRole("button", { name: "Volver" }));
    expect(onNombreChange).toHaveBeenCalledWith("Batería B");
    expect(onCreate).toHaveBeenCalledTimes(1);
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it("impide registrar un grado incompleto", () => {
    const onCreate = vi.fn();
    render(
      <RangoCreateView
        abreviacion="Sgto"
        nombreCompleto=""
        orden="1"
        saving={false}
        suggestedOrder={2}
        onBack={vi.fn()}
        onCreate={onCreate}
        onAbreviacionChange={vi.fn()}
        onNombreCompletoChange={vi.fn()}
        onOrdenChange={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: "Registrar grado" }));
    expect(onCreate).not.toHaveBeenCalled();
  });

  it("mantiene el selector de tipo de artículo", () => {
    const onTipoChange = vi.fn();
    render(
      <ArticuloCreateView
        nombre="Papel"
        tipo="OFICINA"
        saving={false}
        onBack={vi.fn()}
        onCreate={vi.fn()}
        onNombreChange={vi.fn()}
        onTipoChange={onTipoChange}
      />
    );
    fireEvent.change(screen.getByLabelText("Tipo *"), { target: { value: "LIMPIEZA" } });
    expect(onTipoChange).toHaveBeenCalledWith("LIMPIEZA");
  });

  it("mantiene el envío nativo cuando el catálogo usa formulario", () => {
    const submit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    render(
      <CatalogCreateLayout
        title="Equipo"
        description="Descripción"
        saving={false}
        onBack={vi.fn()}
        onSubmit={submit}
        actionDescription="Alta"
        action={<Button type="submit">Registrar</Button>}
      >
        <input aria-label="Nombre" />
      </CatalogCreateLayout>
    );
    fireEvent.click(screen.getByRole("button", { name: "Registrar" }));
    expect(submit).toHaveBeenCalledTimes(1);
  });
});
