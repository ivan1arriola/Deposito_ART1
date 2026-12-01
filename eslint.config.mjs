import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "coverage/**",
    "reports/**",
    "playwright-report/**",
    "test-results/**",
    "next-env.d.ts",
    "src/generated/prisma/**",
    // Distribución minificada de PDF.js (Mozilla), no código fuente propio.
    "public/pdf.worker.min.mjs",
  ]),
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
        },
      ],
      eqeqeq: ["error", "always"],
      "prefer-const": "error",
      "no-var": "error",
    },
  },
  {
    files: ["scripts/*.js"],
    rules: {
      "@typescript-eslint/no-require-imports": "off",
      "prefer-const": "off",
    },
  },
]);

export default eslintConfig;
