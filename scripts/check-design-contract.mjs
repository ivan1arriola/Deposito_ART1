import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const palette = {
  "--military-50": "#f4f5f1",
  "--military-100": "#e8ece2",
  "--military-200": "#d7ddcc",
  "--military-300": "#b7c2ac",
  "--military-400": "#99a488",
  "--military-500": "#6f7a55",
  "--military-600": "#5c6b49",
  "--military-700": "#4b5d3a",
  "--military-800": "#34432c",
  "--military-900": "#252c21",
  "--military-950": "#161d13",
  "--military-accent": "#ffcc00",
};
const aliases = {
  "--color-military-canvas": "var(--military-200)",
  "--color-military-surface": "var(--military-50)",
  "--color-military-subtle": "var(--military-100)",
  "--color-military-border": "var(--military-300)",
  "--color-military-control-border": "var(--military-600)",
  "--color-military-muted": "var(--military-700)",
  "--color-military-action": "var(--military-700)",
  "--color-military-nav": "var(--military-800)",
  "--color-military-deep": "var(--military-900)",
  "--color-military-focus": "var(--military-900)",
  "--color-military-accent": "var(--military-accent)",
  "--color-military-on-action": "#ffffff",
};
const typeScale = {
  aux: ["0.8rem", "1.5"],
  base: ["1rem", "1.5"],
  h4: ["1.25rem", "1.3"],
  h3: ["1.5625rem", "1.2"],
  h2: ["1.953125rem", "1.15"],
  h1: ["2.44140625rem", "1.1"],
};

function declaration(css, name) {
  const matches = [...css.matchAll(new RegExp(`^\\s*${name}:\\s*([^;]+);`, "gm"))];
  assert.equal(matches.length, 1, `Declaración única requerida: ${name}`);
  return matches[0][1].trim().toLowerCase();
}

function resolve(css, name, seen = new Set()) {
  assert.ok(!seen.has(name), `Referencia circular: ${name}`);
  seen.add(name);
  const value = declaration(css, name);
  const reference = /^var\((--[\w-]+)\)$/.exec(value);
  return reference ? resolve(css, reference[1], seen) : value;
}

function luminance(hex) {
  assert.match(hex, /^#[0-9a-f]{6}$/i, `Color sRGB opaco requerido: ${hex}`);
  const channels = [1, 3, 5].map((offset) => {
    const s = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

function contrast(a, b) {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

function check(css) {
  const expected = {
    ...palette,
    ...aliases,
    "--radius-sm": "6px",
    "--radius-md": "8px",
    "--radius-lg": "12px",
  };
  for (const [level, [size, height]] of Object.entries(typeScale)) {
    expected[`--text-ui-${level}`] = size;
    expected[`--text-ui-${level}--line-height`] = height;
  }
  for (const [name, value] of Object.entries(expected)) {
    assert.equal(declaration(css, name), value, `Contrato de diseño: ${name}`);
  }

  const pairs = [
    ["military-deep", "military-canvas", 4.5],
    ["military-deep", "military-surface", 4.5],
    ["military-muted", "military-canvas", 4.5],
    ["military-muted", "military-surface", 4.5],
    ["military-on-action", "military-action", 4.5],
    ["military-on-action", "military-nav", 4.5],
    ["military-on-action", "military-deep", 4.5],
    ["military-control-border", "military-canvas", 3],
    ["military-control-border", "military-surface", 3],
    ["military-focus", "military-surface", 3],
    ["military-accent", "military-nav", 3],
    ["military-accent", "military-deep", 3],
    ["status-success", "status-success-soft", 4.5],
    ["status-warning", "status-warning-soft", 4.5],
    ["status-error", "status-error-soft", 4.5],
    ["status-info", "status-info-soft", 4.5],
  ];
  for (const [foreground, background, minimum] of pairs) {
    const ratio = contrast(
      resolve(css, `--color-${foreground}`),
      resolve(css, `--color-${background}`)
    );
    assert.ok(ratio >= minimum, `${foreground}/${background}: ${ratio} < ${minimum}`);
    console.log(`${foreground}/${background}: ${ratio.toFixed(2)}:1`);
  }
}

const css = readFileSync("src/app/globals.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
assert.equal(contrast("#000000", "#ffffff"), 21);
assert.equal(contrast("#ffffff", "#ffffff"), 1);
assert.throws(() => resolve("  --a: var(--a);", "--a"));
assert.throws(() => declaration("  --a: #ffffff;\n  --a: #000000;", "--a"));
assert.throws(() => check(css.replace("--military-200: #d7ddcc;", "--military-200: #ffffff;")));
check(css);
console.log("Contrato de diseño y contraste: OK.");
