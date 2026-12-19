export function safeDivide(numerator, denominator) {
  if (!denominator) {
    return 0;
  }
  return numerator / denominator;
}

export function round(value, digits = 3) {
  return Number(value.toFixed(digits));
}

export function countMatches(text, pattern) {
  return (text.match(pattern) ?? []).length;
}

export function uniqueStrings(list) {
  return Array.from(new Set(list.filter(Boolean)));
}

export function toPosixPath(filePath) {
  return filePath.replace(/\\/g, "/");
}
