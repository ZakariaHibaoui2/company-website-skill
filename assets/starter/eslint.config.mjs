import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Allowed on purpose: some states only exist in the browser (saved choices, the address, reduced motion) and are read right after the first paint.
    rules: { "react-hooks/set-state-in-effect": "off" },
  },
  // og.tsx draws the share image, not a page.
  { files: ["src/lib/content/og.tsx"], rules: { "@next/next/no-img-element": "off" } },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
