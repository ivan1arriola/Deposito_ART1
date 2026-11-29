import { defineConfig } from "vitest/config";
import base from "./vitest.config.ts";

export default defineConfig({
  ...base,
  test: {
    ...base.test,
    coverage: {
      ...base.test?.coverage,
      include: ["src/**/*.{ts,tsx}"],
      reporter: ["json"],
      reportsDirectory: "reports/coverage-expanded",
      thresholds: { lines: 0, functions: 0, branches: 0, statements: 0 },
    },
  },
});
