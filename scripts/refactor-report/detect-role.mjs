import path from "node:path";
import { toPosixPath } from "./metric-primitives.mjs";

export function detectRole(filePath, text) {
  const normalizedPath = toPosixPath(filePath);
  const extension = path.extname(normalizedPath).toLowerCase();
  const baseName = path.basename(normalizedPath, extension);

  const hasJsx = /<([A-Za-z][A-Za-z0-9._:-]*)(\s|\/?>)/.test(text) && !/^\s*<\?xml\b/i.test(text);

  const isHookLike = /^use[A-Z0-9]/.test(baseName) || /\/hooks?\//i.test(normalizedPath);
  const isServiceLike =
    /\.service\./i.test(normalizedPath) ||
    /\/services?\//i.test(normalizedPath) ||
    /\/api\//i.test(normalizedPath);
  const isUtilityLike =
    /\.utils?\./i.test(normalizedPath) ||
    /\.helpers?\./i.test(normalizedPath) ||
    /\/utils?\//i.test(normalizedPath) ||
    /\/helpers?\//i.test(normalizedPath);
  const isTypeLike =
    /\.types\./i.test(normalizedPath) ||
    /\.models?\./i.test(normalizedPath) ||
    /\/types?\//i.test(normalizedPath) ||
    /\/model\//i.test(normalizedPath);
  const isComponentLikePath =
    /\/components?\//i.test(normalizedPath) ||
    /\/app\//i.test(normalizedPath) ||
    /\/views?\//i.test(normalizedPath) ||
    /\/screens?\//i.test(normalizedPath) ||
    /\/pages?\//i.test(normalizedPath);

  const isScriptLike = /\/scripts?\//i.test(normalizedPath);

  if (isTypeLike && !hasJsx) {
    return "TYPE";
  }

  if (isHookLike && !hasJsx) {
    return "HOOK";
  }

  if ((extension === ".tsx" || extension === ".jsx") && (hasJsx || isComponentLikePath)) {
    return "REACT_COMPONENT";
  }

  if (hasJsx && isComponentLikePath) {
    return "REACT_COMPONENT";
  }

  if (isServiceLike) {
    return "SERVICE";
  }

  if (isUtilityLike) {
    return "UTILITY";
  }

  if (isScriptLike) {
    return "SCRIPT";
  }

  return "MODULE";
}
