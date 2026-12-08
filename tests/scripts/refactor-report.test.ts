import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const entry = path.resolve("scripts/refactor-report.mjs");

describe("reporte auxiliar de refactorización", () => {
  let cwd: string;

  beforeEach(() => {
    cwd = mkdtempSync(path.join(tmpdir(), "refactor-report-test-"));
    mkdirSync(path.join(cwd, "src/widgets"), { recursive: true });
    writeFileSync(
      path.join(cwd, "src/widgets/Ficha.tsx"),
      "export function Ficha({ title }: { title: string }) { return <p>{title}</p>; }\n"
    );
    writeFileSync(
      path.join(cwd, "src/useEstado.ts"),
      'import { useState } from "react";\nexport function useEstado() { return useState(false); }\n'
    );
    writeFileSync(path.join(cwd, "src/widgets/Ficha.test.ts"), "const marker = true;\n");
  });

  afterEach(() => rmSync(cwd, { recursive: true, force: true }));

  function run(...args: string[]) {
    const result = spawnSync(process.execPath, [entry, ...args], { cwd, encoding: "utf8" });
    expect(result.error).toBeUndefined();
    expect(result.signal).toBeNull();
    return result;
  }

  function read(name: string) {
    return readFileSync(path.join(cwd, name), "utf8");
  }

  function withoutTimestamp(content: string) {
    const iso = /\b\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z\b/g;
    const timestamps = content.match(iso) ?? [];
    expect(timestamps).toHaveLength(1);
    expect(new Date(timestamps.join("")).toISOString()).toBe(timestamps.join(""));
    return content.replace(iso, "<fecha ISO>");
  }

  it("limita la tabla sin truncar el backlog por carpeta", () => {
    const result = run("--top", "1", "--markdown-out", "salida/backlog.md");
    expect(result.status).toBe(0);
    expect(result.stderr).toBe("");
    expect(result.stdout).toMatchSnapshot();
    expect(withoutTimestamp(read("salida/backlog.md"))).toMatchSnapshot();
  });

  it("presenta los detalles de componentes, hooks y módulos en la tabla", () => {
    const result = run("--include-tests");
    expect(result.status).toBe(0);
    expect(result.stderr).toBe("");
    expect(result.stdout).toContain("Top 3 hotspots:");
    expect(result.stdout).toMatch(/MODULE[^\n]+Ficha\.test\.ts\n +mod=.+ \| imports=0/);
    expect(result.stdout).toMatch(/HOOK[^\n]+useEstado\.ts\n +hooks=/);
    expect(result.stdout).toMatch(/REACT_COMPONENT[^\n]+Ficha\.tsx\n +props=/);
  });

  it("escribe JSON detallado con opciones, todos los resultados y salto final", () => {
    const result = run(
      "--targets",
      "src,src",
      "--top",
      "1",
      "--format",
      "JSON",
      "--out",
      "salida/reporte.json",
      "--markdown-out",
      "salida/backlog.md",
      "--include-tests"
    );
    expect(result.status).toBe(0);
    expect(result.stderr).toBe("");
    expect(result.stdout).toBe(
      "Reporte generado en: salida/reporte.json\nBacklog markdown generado en: salida/backlog.md\n"
    );
    expect(withoutTimestamp(read("salida/reporte.json"))).toMatchSnapshot();
  });

  it("mantiene el escaneo vacío como éxito sin filas", () => {
    const result = run("--targets", "ausente", "--format", "desconocido", "--fail-on-high-risk");
    expect(result.status).toBe(0);
    expect(result.stderr).toBe("");
    expect(result.stdout).toBe(
      [
        "=== Architecture Refactor Report v2 ===",
        "Archivos analizados: 0",
        "LOC total: 0",
        "Riesgo promedio: 0/100",
        "Distribucion: BAJO=0, MEDIO=0, ALTO=0, CRITICO=0",
        "Roles: ",
        "Acciones sugeridas: ",
        "",
        "Top 0 hotspots:",
        "score | nivel    | rol             | loc  | compl | depth | archivo",
        "------|----------|-----------------|------|-------|-------|--------",
        "",
        "Primer paso por hotspot:",
        "",
        "Arquitectura destino sugerida:",
        "",
      ].join("\n")
    );
  });

  it("genera ambos artefactos antes de devolver código 2 con riesgo alto", () => {
    const large = Array.from({ length: 680 }, (_, i) => `const marcador_${i} = ${i};`).join("\n");
    const branches =
      "if (value) {\n".repeat(8) + "if (value) value += 1;\n".repeat(76) + "}\n".repeat(8);
    writeFileSync(
      path.join(cwd, "src/fixture.js"),
      `${large}\nfunction ejercicio(value) {\n${branches}}\n`
    );
    const result = run(
      "--fail-on-high-risk",
      "--format",
      "json",
      "--out",
      "salida/reporte.json",
      "--markdown-out",
      "salida/backlog.md"
    );
    expect(result.status).toBe(2);
    expect(result.stderr).toBe("");
    expect(read("salida/reporte.json")).toMatch(/"riskLevel": "(ALTO|CRITICO)"/);
    expect(read("salida/backlog.md")).toMatch(/src\/fixture\.js \(score=\d+, (ALTO|CRITICO)\)/);
  });

  it("devuelve código 1 y no escribe Markdown si falla el archivo principal", () => {
    writeFileSync(path.join(cwd, "ocupado"), "");
    const result = run("--out", "ocupado/reporte.txt", "--markdown-out", "salida/backlog.md");
    expect(result.status).toBe(1);
    expect(result.stdout).toMatch(
      /^No se pudo generar el reporte arquitectonico de refactorizacion\.\n/
    );
    expect(result.stdout).toContain("ocupado");
    expect(result.stderr).toBe("");
    expect(() => read("salida/backlog.md")).toThrow();
  });
});
