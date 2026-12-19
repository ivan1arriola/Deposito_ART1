import { countMatches } from "./metric-primitives.mjs";
import { extractBalancedBody } from "./source-structure.mjs";

function estimateReturnedObjectFields(text) {
  const match = /return\s*{/.exec(text);
  if (!match) {
    return 0;
  }

  const openIndex = text.indexOf("{", match.index);
  const block = extractBalancedBody(text, openIndex);
  if (!block) {
    return 0;
  }

  return block.body
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /^[A-Za-z0-9_$]+\s*(,|:)/.test(line)).length;
}

export function analyzeHook(text, shared) {
  const hookCalls = countMatches(text, /\buse[A-Z][A-Za-z0-9_]*\s*\(/g);
  const stateHooks = countMatches(text, /\buseState\s*\(/g);
  const effectHooks = countMatches(text, /\buseEffect\s*\(/g);
  const memoHooks =
    countMatches(text, /\buseMemo\s*\(/g) + countMatches(text, /\buseCallback\s*\(/g);
  const fetchCalls =
    countMatches(text, /\bfetch\s*\(/g) +
    countMatches(text, /\baxios\./g) +
    countMatches(text, /\bprisma\./g) +
    countMatches(text, /\bgraphqlClient\./g);
  const returnedFieldCount = estimateReturnedObjectFields(text);

  let modularityPenalty = 0;

  if (shared.loc > 180) {
    modularityPenalty += Math.min(24, Math.ceil((shared.loc - 180) / 10));
  }

  if (shared.complexityEstimate > 20) {
    modularityPenalty += Math.min(18, shared.complexityEstimate - 20);
  }

  if (returnedFieldCount > 8) {
    modularityPenalty += Math.min(12, (returnedFieldCount - 8) * 2);
  }

  if (effectHooks > 3) {
    modularityPenalty += Math.min(10, (effectHooks - 3) * 2);
  }

  const modularityHealth = Math.max(0, 100 - modularityPenalty);

  return {
    role: "HOOK",
    hookCalls,
    stateHooks,
    effectHooks,
    memoHooks,
    fetchCalls,
    returnedFieldCount,
    modularityHealth,
  };
}

export function analyzeService(text, shared) {
  const exportedFunctions =
    countMatches(text, /\bexport\s+(?:async\s+)?function\s+[A-Za-z0-9_$]+\s*\(/g) +
    countMatches(text, /\bexport\s+const\s+[A-Za-z0-9_$]+\s*=\s*(?:async\s*)?\(/g);

  const fetchCalls =
    countMatches(text, /\bfetch\s*\(/g) +
    countMatches(text, /\baxios\./g) +
    countMatches(text, /\bprisma\./g) +
    countMatches(text, /\bgraphqlClient\./g);

  const hasJsx = /<([A-Za-z][A-Za-z0-9._:-]*)(\s|\/?>)/.test(text);
  const hasHookCalls = /\buse[A-Z][A-Za-z0-9_]*\s*\(/.test(text);

  let modularityPenalty = 0;

  if (shared.loc > 220) {
    modularityPenalty += Math.min(24, Math.ceil((shared.loc - 220) / 12));
  }

  if (shared.complexityEstimate > 22) {
    modularityPenalty += Math.min(20, shared.complexityEstimate - 22);
  }

  if (exportedFunctions > 8) {
    modularityPenalty += Math.min(12, exportedFunctions - 8);
  }

  if (hasJsx) {
    modularityPenalty += 18;
  }

  if (hasHookCalls) {
    modularityPenalty += 16;
  }

  const modularityHealth = Math.max(0, 100 - modularityPenalty);

  return {
    role: "SERVICE",
    exportedFunctions,
    fetchCalls,
    hasJsx,
    hasHookCalls,
    modularityHealth,
  };
}

export function analyzeUtility(text, shared) {
  const exportedFunctions =
    countMatches(text, /\bexport\s+(?:async\s+)?function\s+[A-Za-z0-9_$]+\s*\(/g) +
    countMatches(text, /\bexport\s+const\s+[A-Za-z0-9_$]+\s*=\s*(?:async\s*)?\(/g);

  const hasJsx = /<([A-Za-z][A-Za-z0-9._:-]*)(\s|\/?>)/.test(text);
  const hasFetch =
    /\bfetch\s*\(/.test(text) ||
    /\baxios\./.test(text) ||
    /\bprisma\./.test(text) ||
    /\bgraphqlClient\./.test(text);

  let modularityPenalty = 0;

  if (shared.loc > 200) {
    modularityPenalty += Math.min(20, Math.ceil((shared.loc - 200) / 12));
  }

  if (shared.complexityEstimate > 18) {
    modularityPenalty += Math.min(18, shared.complexityEstimate - 18);
  }

  if (exportedFunctions > 12) {
    modularityPenalty += Math.min(12, exportedFunctions - 12);
  }

  if (hasJsx) {
    modularityPenalty += 18;
  }

  if (hasFetch) {
    modularityPenalty += 10;
  }

  const modularityHealth = Math.max(0, 100 - modularityPenalty);

  return {
    role: "UTILITY",
    exportedFunctions,
    hasJsx,
    hasFetch,
    modularityHealth,
  };
}

export function analyzeTypeModule(text, shared) {
  const interfaceCount = countMatches(text, /\binterface\s+[A-Za-z0-9_]+\b/g);
  const typeCount = countMatches(text, /\btype\s+[A-Za-z0-9_]+\s*=/g);
  const enumCount = countMatches(text, /\benum\s+[A-Za-z0-9_]+\b/g);
  const hasJsx = /<([A-Za-z][A-Za-z0-9._:-]*)(\s|\/?>)/.test(text);

  let modularityPenalty = 0;

  if (shared.loc > 180) {
    modularityPenalty += Math.min(18, Math.ceil((shared.loc - 180) / 12));
  }

  if (hasJsx) {
    modularityPenalty += 24;
  }

  const modularityHealth = Math.max(0, 100 - modularityPenalty);

  return {
    role: "TYPE",
    interfaceCount,
    typeCount,
    enumCount,
    hasJsx,
    modularityHealth,
  };
}

export function analyzeGenericModule(role, text, shared) {
  const exportedFunctions =
    countMatches(text, /\bexport\s+(?:async\s+)?function\s+[A-Za-z0-9_$]+\s*\(/g) +
    countMatches(text, /\bexport\s+const\s+[A-Za-z0-9_$]+\s*=\s*(?:async\s*)?\(/g);

  const hasJsx = /<([A-Za-z][A-Za-z0-9._:-]*)(\s|\/?>)/.test(text);
  const hookCalls = countMatches(text, /\buse[A-Z][A-Za-z0-9_]*\s*\(/g);
  const fetchCalls =
    countMatches(text, /\bfetch\s*\(/g) +
    countMatches(text, /\baxios\./g) +
    countMatches(text, /\bprisma\./g);

  let modularityPenalty = 0;

  if (shared.loc > 220) {
    modularityPenalty += Math.min(20, Math.ceil((shared.loc - 220) / 12));
  }

  if (shared.complexityEstimate > 22) {
    modularityPenalty += Math.min(18, shared.complexityEstimate - 22);
  }

  const modularityHealth = Math.max(0, 100 - modularityPenalty);

  return {
    role,
    exportedFunctions,
    hasJsx,
    hookCalls,
    fetchCalls,
    modularityHealth,
  };
}
