import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import eslintConfigPrettier from "eslint-config-prettier";
import globals from "globals";
import tseslint from "typescript-eslint";

/* Callers import `@delineette/pdf/rotation` so they can use quarter-turn
 * helpers without loading pdf.js. Keep that subpath free of pdfjs-dist.
 */
const rotationImportRestriction = {
  paths: [
    {
      name: "pdfjs-dist",
      message:
        "The rotation subpath must not import pdf.js, so callers can use it without loading pdfjs-dist.",
    },
  ],
  patterns: [
    {
      group: ["pdfjs-dist/*"],
      message:
        "The rotation subpath must not import pdf.js, so callers can use it without loading pdfjs-dist.",
    },
  ],
};

export default defineConfig(
  { ignores: ["dist"] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.ts"],
    languageOptions: {
      ecmaVersion: 2023,
      globals: globals.browser,
    },
  },
  {
    files: ["src/rotation.ts"],
    rules: {
      "no-restricted-imports": ["error", rotationImportRestriction],
    },
  },
  {
    files: ["vitest.config.ts", "src/vite.ts"],
    languageOptions: {
      globals: globals.node,
    },
  },
  eslintConfigPrettier,
);
