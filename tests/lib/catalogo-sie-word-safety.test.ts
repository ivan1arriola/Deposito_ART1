import { describe, expect, it } from "vitest";
import { sanitizeCatalogoHtml } from "@/lib/server/catalogo-sie/sanitizeCatalogoHtml";
import { truncateCatalogoHtml } from "@/lib/server/catalogo-sie/truncateCatalogoHtml";

describe("Seguridad de HTML del catálogo SIE", () => {
  it("elimina atributos activos, etiquetas peligrosas y enlaces no permitidos", () => {
    const raw = [
      '<p onclick="alert(1)">Texto<img src=x onerror=alert(1)></p>',
      "<svg><script>alert(1)</script></svg>",
      '<a href="java&#x73;cript:alert(1)">Uno</a>',
      '<a href="//example.test">Dos</a>',
      '<a href="/interno">Tres</a>',
    ].join("");
    expect(sanitizeCatalogoHtml(raw)).toBe("<p>Texto</p><a>Uno</a><a>Dos</a><a>Tres</a>");
  });

  it("permite enlaces HTTP y preserva los atributos de tablas", () => {
    const raw =
      '<table><tr><td colspan="2">Dato</td></tr></table><a href="https://example.test">Más</a>';
    const clean = sanitizeCatalogoHtml(raw);
    expect(clean).toContain('<td colspan="2">Dato</td>');
    expect(clean).toContain('href="https://example.test"');
    expect(clean).toContain('rel="noopener noreferrer"');
  });

  it("devuelve una estructura equilibrada que no excede el límite", () => {
    const html = sanitizeCatalogoHtml(
      "<table><tr><td>" + "dato ".repeat(100) + "</td></tr></table>"
    );
    const limited = truncateCatalogoHtml(html, 120);
    expect(limited.length).toBeLessThanOrEqual(120);
    expect(limited).toContain("dato");
    expect(limited.endsWith("</td></tr></table>")).toBe(true);
    expect(sanitizeCatalogoHtml(limited)).toBe(limited);
  });

  it("conserva un documento que ya cumple el límite", () => {
    const html = "<p>Dato</p>";
    expect(truncateCatalogoHtml(html, html.length)).toBe(html);
  });

  it("devuelve contenido vacío si el presupuesto es cero", () => {
    expect(truncateCatalogoHtml("<p>Dato</p>", 0)).toBe("");
  });
});
