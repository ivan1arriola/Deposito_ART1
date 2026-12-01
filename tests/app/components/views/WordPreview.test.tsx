// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { WordPreview } from "@/app/components/views/catalogo-sie/WordPreview";
import type { CatalogoSieMetadata } from "@/types/catalogo-sie";

afterEach(cleanup);

const metadata: CatalogoSieMetadata = {
  revision: 1,
  nombreArchivo: "catalogo.docx",
  extension: "docx",
  mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  tamanoBytes: 1200,
  sha256: "hash",
  subidoAt: "2026-11-29T12:00:00.000Z",
  subidoPor: "admin",
};

describe("Vista previa Word", () => {
  it("sincroniza el documento aislado al cambiar el contenido sin perder la sanitización", () => {
    const { rerender } = render(
      <WordPreview html="<p>Primera versión</p><script>alert(1)</script>" metadata={metadata} />
    );
    const frame = screen.getByTitle<HTMLIFrameElement>("Vista previa del documento Word");
    expect(frame.getAttribute("sandbox")).toBe("");
    expect(frame.srcdoc).toContain("Primera versión");
    expect(frame.srcdoc).not.toContain("<script>");
    rerender(<WordPreview html="<p>Segunda versión</p>" metadata={metadata} />);
    expect(frame.srcdoc).toContain("Segunda versión");
    expect(frame.srcdoc).not.toContain("Primera versión");
  });
});
