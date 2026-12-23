import eslint from "@eslint/js";
import svelte from "eslint-plugin-svelte";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: ["node_modules/**", ".svelte-kit/**", "build/**", "test-results/**", "playwright-report/**"],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  ...svelte.configs["flat/recommended"],
  {
    files: ["static/week2/cart.js"],
    languageOptions: {
      globals: {
        document: "readonly",
        Element: "readonly",
        HTMLElement: "readonly",
        HTMLButtonElement: "readonly",
        HTMLInputElement: "readonly",
      },
    },
  },
  {
    files: ["**/*.svelte"],
    languageOptions: {
      globals: {
        SubmitEvent: "readonly",
        Response: "readonly",
        fetch: "readonly",
      },
      parserOptions: {
        parser: tseslint.parser,
      },
    },
  },
);
