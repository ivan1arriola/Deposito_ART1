import { readFileSync } from "node:fs";
import type { NextConfig } from "next";

const parseCsvEnv = (rawValue: string | undefined) =>
  (rawValue ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter((value) => value.length > 0);

const allowedDevOrigins = parseCsvEnv(process.env.NEXT_DEV_ALLOWED_ORIGINS);
const { version: appVersion } = JSON.parse(readFileSync("./package.json", "utf8")) as {
  version: string;
};

const nextConfig: NextConfig = {
  ...(allowedDevOrigins.length > 0 ? { allowedDevOrigins } : {}),
  outputFileTracingIncludes: {
    "/api/catalogo-sie": ["./build/sie-document-worker.cjs"],
    "/api/catalogo-sie/vista": ["./build/sie-document-worker.cjs"],
  },
  env: {
    NEXT_PUBLIC_APP_VERSION: appVersion,
  },
};

export default nextConfig;
