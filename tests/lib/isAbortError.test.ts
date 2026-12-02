import { describe, expect, it } from "vitest";
import { isAbortError } from "@/lib/isAbortError";

describe("isAbortError", () => {
  it.each([
    new DOMException("Cancelado", "AbortError"),
    Object.assign(new Error("Cancelado"), { name: "AbortError" }),
    { name: "AbortError" },
    { code: 20 },
    { message: "request aborted" },
    { message: "signal is aborted without reason" },
  ])("reconoce una cancelación: %j", (reason) => {
    expect(isAbortError(reason)).toBe(true);
  });

  it.each([undefined, null, "aborted", {}, new Error("Falla")])(
    "no confunde otros errores con cancelaciones: %j",
    (reason) => expect(isAbortError(reason)).toBe(false)
  );
});
