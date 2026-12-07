import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const palette = {
  "--military-50": "#ffffff",
  "--military-100": "#f3f4f2",
  "--military-200": "#edf0ec",
  "--military-300": "#dfe3de",
  "--military-400": "#a6af9f",
  "--military-500": "#788475",
  "--military-600": "#57615b",
  "--military-700": "#52634b",
  "--military-800": "#34433a",
  "--military-900": "#28332c",
  "--military-950": "#161d13",
  "--military-accent": "#ffcc00",
};
const semanticColors = {
  "--status-success-strong": "#38634b",
  "--status-success-soft": "#eaf3ec",
  "--status-warning-strong": "#805600",
  "--status-warning-soft": "#fff4df",
  "--status-error-strong": "#a32626",
  "--status-error-soft": "#fceeee",
  "--status-info-strong": "#245a83",
  "--status-info-soft": "#eaf2f8",
  "--color-text-primary": "#202723",
  "--color-surface-canvas": "var(--military-100)",
  "--color-surface-base": "var(--military-50)",
  "--color-border-strong": "var(--military-600)",
};
const aliases = {
  "--color-military-canvas": "var(--military-100)",
  "--color-military-surface": "var(--military-50)",
  "--color-military-subtle": "var(--military-200)",
  "--color-military-border": "var(--military-300)",
  "--color-military-control-border": "var(--military-600)",
  "--color-military-muted": "var(--military-600)",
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
    ...semanticColors,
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
    ["text-primary", "military-canvas", 4.5],
    ["text-primary", "military-surface", 4.5],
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
assert.throws(() => check(css.replace("--military-100: #f3f4f2;", "--military-100: #ffffff;")));
check(css);
console.log("Contrato de diseño y contraste: OK.");
