function lineNumberFromIndex(text, index) {
  return text.slice(0, index).split(/\r?\n/).length;
}

function findMatchingBrace(text, openIndex) {
  if (openIndex < 0 || text[openIndex] !== "{") {
    return -1;
  }

  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  let inLineComment = false;
  let inBlockComment = false;
  let escaped = false;

  for (let i = openIndex; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1] ?? "";

    if (inLineComment) {
      if (char === "\n") {
        inLineComment = false;
      }
      continue;
    }

    if (inBlockComment) {
      if (char === "*" && next === "/") {
        inBlockComment = false;
        i += 1;
      }
      continue;
    }

    if (inSingle) {
      if (!escaped && char === "'") {
        inSingle = false;
      }
      escaped = !escaped && char === "\\";
      continue;
    }

    if (inDouble) {
      if (!escaped && char === '"') {
        inDouble = false;
      }
      escaped = !escaped && char === "\\";
      continue;
    }

    if (inTemplate) {
      if (!escaped && char === "`") {
        inTemplate = false;
      }
      escaped = !escaped && char === "\\";
      continue;
    }

    if (char === "/" && next === "/") {
      inLineComment = true;
      i += 1;
      continue;
    }

    if (char === "/" && next === "*") {
      inBlockComment = true;
      i += 1;
      continue;
    }

    if (char === "'") {
      inSingle = true;
      escaped = false;
      continue;
    }

    if (char === '"') {
      inDouble = true;
      escaped = false;
      continue;
    }

    if (char === "`") {
      inTemplate = true;
      escaped = false;
      continue;
    }

    if (char === "{") {
      depth += 1;
      continue;
    }

    if (char === "}") {
      depth -= 1;
      if (depth === 0) {
        return i;
      }
    }
  }

  return -1;
}

export function extractBalancedBody(text, startIndex) {
  const openIndex = text.indexOf("{", startIndex);
  if (openIndex < 0) {
    return null;
  }

  const closeIndex = findMatchingBrace(text, openIndex);
  if (closeIndex < 0) {
    return null;
  }

  return {
    openIndex,
    closeIndex,
    body: text.slice(openIndex + 1, closeIndex),
  };
}

export function extractFunctions(text) {
  const patterns = [
    {
      kind: "function",
      regex: /\b(?:export\s+default\s+|export\s+)?async\s+function\s+([A-Za-z0-9_$]+)\s*\(/g,
    },
    {
      kind: "function",
      regex: /\b(?:export\s+default\s+|export\s+)?function\s+([A-Za-z0-9_$]+)\s*\(/g,
    },
    {
      kind: "arrow",
      regex:
        /\b(?:export\s+const\s+|export\s+let\s+|const\s+|let\s+)([A-Za-z0-9_$]+)\s*=\s*(?:async\s*)?\([^)]*\)\s*=>/g,
    },
    {
      kind: "arrow",
      regex:
        /\b(?:export\s+const\s+|export\s+let\s+|const\s+|let\s+)([A-Za-z0-9_$]+)\s*=\s*(?:async\s*)?[A-Za-z0-9_$]+\s*=>/g,
    },
  ];

  const results = [];

  for (const { kind, regex } of patterns) {
    for (const match of text.matchAll(regex)) {
      const name = match[1];
      const index = match.index ?? 0;
      results.push({
        name,
        kind,
        line: lineNumberFromIndex(text, index),
      });
    }
  }

  results.sort((a, b) => a.line - b.line);

  const deduped = [];
  const seen = new Set();
  for (const item of results) {
    const key = `${item.name}:${item.line}`;
    if (!seen.has(key)) {
      seen.add(key);
      deduped.push(item);
    }
  }

  return deduped;
}

export function extractPropContracts(text) {
  const contracts = [];

  const interfaceRegex = /interface\s+([A-Za-z0-9_]+Props)\s*{/g;
  for (const match of text.matchAll(interfaceRegex)) {
    const name = match[1];
    const start = (match.index ?? 0) + match[0].lastIndexOf("{");
    const block = extractBalancedBody(text, start);
    if (!block) {
      continue;
    }
    contracts.push(parsePropContract(name, block.body));
  }

  const typeRegex = /type\s+([A-Za-z0-9_]+Props)\s*=\s*{/g;
  for (const match of text.matchAll(typeRegex)) {
    const name = match[1];
    const start = (match.index ?? 0) + match[0].lastIndexOf("{");
    const block = extractBalancedBody(text, start);
    if (!block) {
      continue;
    }
    contracts.push(parsePropContract(name, block.body));
  }

  return contracts;
}

function parsePropContract(name, body) {
  const lines = body.split(/\r?\n/).map((line) => line.trim());
  let propCount = 0;
  let booleanCount = 0;
  let callbackCount = 0;
  let childrenCount = 0;

  for (const line of lines) {
    if (!line || line.startsWith("//") || line.startsWith("/*") || line.startsWith("*")) {
      continue;
    }

    if (/^[A-Za-z0-9_$"'[\]?]+\??\s*:/.test(line)) {
      propCount += 1;

      if (/:\s*boolean\b/.test(line) || /:\s*Boolean\b/.test(line)) {
        booleanCount += 1;
      }

      if (/:\s*\(/.test(line) || /=>/.test(line)) {
        callbackCount += 1;
      }

      if (/^children\??\s*:/.test(line)) {
        childrenCount += 1;
      }
    }
  }

  return {
    name,
    propCount,
    booleanCount,
    callbackCount,
    childrenCount,
  };
}
