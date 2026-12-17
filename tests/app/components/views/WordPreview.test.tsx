// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { useLayoutEffect } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, expect, it } from "vitest";
import { WordPreview } from "@/app/components/views/catalogo-sie/WordPreview";
import type { CatalogoSieMetadata } from "@/types/catalogo-sie";

const metadata: CatalogoSieMetadata = {
  revision: 1,
  nombreArchivo: "catalogo.docx",
  extension: "docx",
  mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  tamanoBytes: 100,
  sha256: "hash",
  subidoAt: "2026-11-29T12:00:00Z",
  subidoPor: null,
};

afterEach(cleanup);

it("renderiza el marco vacío y aislado antes de los efectos del navegador", () => {
  const markup = renderToString(
    <WordPreview html="<p>Contenido inicial</p>" metadata={metadata} />
  );

  expect(markup).toContain('title="Vista previa del documento Word"');
  expect(markup).toContain('sandbox=""');
  expect(markup).not.toContain("Contenido inicial");
});

it("actualiza la vista previa aislada cuando cambian el contenido o los metadatos", () => {
  const view = render(<WordPreview html="<p>Contenido inicial</p>" metadata={metadata} />);
  const frame = screen.getByTitle<HTMLIFrameElement>("Vista previa del documento Word");

  expect(frame.getAttribute("sandbox")).toBe("");
  expect(frame.srcdoc).toContain("Content-Security-Policy");
  expect(frame.srcdoc).toContain("<p>Contenido inicial</p>");

  view.rerender(<WordPreview html="<p>Contenido actualizado</p>" metadata={metadata} />);
  expect(frame.srcdoc).toContain("<p>Contenido actualizado</p>");
  expect(frame.srcdoc).not.toContain("Contenido inicial");

  view.rerender(
    <WordPreview
      html="<p>Contenido actualizado</p>"
      metadata={{ ...metadata, nombreArchivo: "nuevo.docx" }}
    />
  );
  expect(frame.srcdoc).toContain("<title>nuevo.docx</title>");
  expect(frame.getAttribute("sandbox")).toBe("");
});

it("sincroniza el documento cuando se conecta el marco, antes de los efectos de diseño", () => {
  let mountedDocument = "";
  function Parent() {
    useLayoutEffect(() => {
      mountedDocument = screen.getByTitle<HTMLIFrameElement>(
        "Vista previa del documento Word"
      ).srcdoc;
    }, []);
    return <WordPreview html="<p>Contenido inicial</p>" metadata={metadata} />;
  }

  render(<Parent />);
  expect(mountedDocument).toContain("<p>Contenido inicial</p>");
});
