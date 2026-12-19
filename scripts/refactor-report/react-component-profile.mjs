import { countMatches } from "./metric-primitives.mjs";
import { extractPropContracts } from "./source-structure.mjs";

export function analyzeReactComponent(filePath, text, shared) {
  const propContracts = extractPropContracts(text);
  const maxProps = propContracts.reduce((max, item) => Math.max(max, item.propCount), 0);
  const maxBooleanProps = propContracts.reduce((max, item) => Math.max(max, item.booleanCount), 0);
  const maxCallbackProps = propContracts.reduce(
    (max, item) => Math.max(max, item.callbackCount),
    0
  );

  const hookCalls = countMatches(text, /\buse[A-Z][A-Za-z0-9_]*\s*\(/g);
  const stateHooks = countMatches(text, /\buseState\s*\(/g);
  const effectHooks = countMatches(text, /\buseEffect\s*\(/g);
  const memoHooks =
    countMatches(text, /\buseMemo\s*\(/g) + countMatches(text, /\buseCallback\s*\(/g);
  const refHooks = countMatches(text, /\buseRef\s*\(/g);
  const customHookCalls = Math.max(
    0,
    hookCalls -
      stateHooks -
      effectHooks -
      memoHooks -
      refHooks -
      countMatches(text, /\buseContext\s*\(/g)
  );

  const jsxLines = text
    .split(/\r?\n/)
    .filter((line) => /<([A-Za-z][A-Za-z0-9._:-]*)(\s|\/?>)/.test(line)).length;

  const jsxElements = countMatches(text, /<([A-Za-z][A-Za-z0-9._:-]*)(\s|\/?>)/g);
  const customElements = countMatches(text, /<([A-Z][A-Za-z0-9_]*)\b/g);
  const htmlElements = countMatches(text, /<([a-z][A-Za-z0-9-]*)\b/g);
  const conditionalRenderCount =
    countMatches(text, /\?\s*</g) + countMatches(text, /&&\s*</g) + countMatches(text, /:\s*</g);
  const helperFunctions = shared.topFunctions.filter((item) => !/^[A-Z]/.test(item.name)).length;
  const componentFunctions = shared.topFunctions.filter((item) => /^[A-Z]/.test(item.name)).length;

  const fetchCalls =
    countMatches(text, /\bfetch\s*\(/g) +
    countMatches(text, /\baxios\./g) +
    countMatches(text, /\bprisma\./g) +
    countMatches(text, /\bgraphqlClient\./g);

  const routeCalls = countMatches(text, /\buseRouter\s*\(/g) + countMatches(text, /\brouter\./g);

  const heavyLogicSignals =
    countMatches(text, /\.map\s*\(/g) +
    countMatches(text, /\.filter\s*\(/g) +
    countMatches(text, /\.reduce\s*\(/g) +
    countMatches(text, /\bnew Map\s*\(/g) +
    countMatches(text, /\bnew Set\s*\(/g);

  let compositionPenalty = 0;

  if (shared.loc > 220) {
    compositionPenalty += Math.min(30, Math.ceil((shared.loc - 220) / 12));
  }

  if (jsxLines > 80) {
    compositionPenalty += Math.min(18, Math.ceil((jsxLines - 80) / 8));
  }

  if (maxProps > 8) {
    compositionPenalty += Math.min(16, (maxProps - 8) * 2);
  }

  if (maxBooleanProps >= 3) {
    compositionPenalty += Math.min(12, (maxBooleanProps - 2) * 3);
  }

  if (hookCalls > 8) {
    compositionPenalty += Math.min(14, hookCalls - 8);
  }

  if (stateHooks > 4) {
    compositionPenalty += Math.min(10, (stateHooks - 4) * 2);
  }

  if (customElements < 4 && shared.loc > 180) {
    compositionPenalty += 14;
  }

  if (fetchCalls > 0) {
    compositionPenalty += Math.min(12, fetchCalls * 4);
  }

  if (helperFunctions > 8) {
    compositionPenalty += Math.min(10, helperFunctions - 8);
  }

  if (shared.internalImports > 12) {
    compositionPenalty += Math.min(12, shared.internalImports - 12);
  }

  const compositionHealth = Math.max(0, 100 - compositionPenalty);

  return {
    role: "REACT_COMPONENT",
    propContracts,
    maxProps,
    maxBooleanProps,
    maxCallbackProps,
    hookCalls,
    stateHooks,
    effectHooks,
    memoHooks,
    refHooks,
    customHookCalls,
    jsxLines,
    jsxElements,
    customElements,
    htmlElements,
    conditionalRenderCount,
    helperFunctions,
    componentFunctions,
    fetchCalls,
    routeCalls,
    heavyLogicSignals,
    compositionHealth,
  };
}
