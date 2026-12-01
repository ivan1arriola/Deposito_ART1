import { describe, expect, it } from "vitest";
import { movementTypeLabel } from "@/app/components/views/dashboard/movementTypeLabel";

describe("movementTypeLabel", () => {
  it("humaniza tipos conocidos y deja pasar los desconocidos", () => {
    expect(movementTypeLabel("DEVOLUCION_PRESTAMO")).toBe("Devolución de préstamo");
    expect(movementTypeLabel("PRESTAMO")).toBe("Préstamo");
    expect(movementTypeLabel("OTRO")).toBe("OTRO");
  });
});
