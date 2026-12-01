// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PersonalTallasFields } from "@/app/components/personal/PersonalTallasFields";
import { TALLA_KEYS, TALLA_LABELS } from "@/lib/tallas";

afterEach(cleanup);

describe("PersonalTallasFields", () => {
  const values = { PARKA: "M", CAMISACO: "", PANTALON: "", KEPI: "58", CALZADO: "" };
  const options = {
    PARKA: ["S", "M", "L"],
    CAMISACO: ["M"],
    PANTALON: ["XL"],
    KEPI: ["58"],
    CALZADO: ["42"],
  };

  it("conserva el orden, las opciones de cada talla y los valores controlados", () => {
    render(<PersonalTallasFields values={values} options={options} onChange={vi.fn()} />);
    const group = screen.getByRole("group", { name: "Tallas y medidas" });
    const selects = within(group).getAllByRole("combobox");
    expect(selects).toHaveLength(TALLA_KEYS.length);
    TALLA_KEYS.forEach((key, index) => {
      const label = `Talla ${TALLA_LABELS[key]}`;
      const select = within(group).getByLabelText(label) as HTMLSelectElement;
      expect(selects[index]).toBe(select);
      expect(select.value).toBe(values[key]);
      const optionValues = Array.from(select.options, (option) => option.value);
      expect(optionValues).toEqual(["", ...options[key]]);
    });
  });

  it("emite la clave y el valor, incluso al borrar una talla", () => {
    const onChange = vi.fn();
    render(<PersonalTallasFields values={values} options={options} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Talla Parka"), { target: { value: "L" } });
    fireEvent.change(screen.getByLabelText("Talla Kepi"), { target: { value: "" } });
    expect(onChange.mock.calls).toEqual([
      ["PARKA", "L"],
      ["KEPI", ""],
    ]);
  });
});
