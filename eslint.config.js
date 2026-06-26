import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactPlugin from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import jestPlugin from "eslint-plugin-jest";
import globals from "globals";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
	// Global ignores
	globalIgnores([
		"node_modules/**",
		"dist/**",
		"coverage/**",
		"*.config.js",
		"*.config.ts",
	]),

	js.configs.recommended,

	...tseslint.configs.recommended,

	{
		files: ["**/*.{ts,tsx}"],

		languageOptions: {
			globals: {
				...globals.browser,
				...globals.node,
				...globals.jest,
			},
		},

		plugins: {
			react: reactPlugin,
			"react-hooks": reactHooks,
			jest: jestPlugin,
		},

		settings: {
			react: {
				version: "detect",
			},
		},

		rules: {
			"react/react-in-jsx-scope": "off",

			"react-hooks/rules-of-hooks": "error",
			"react-hooks/exhaustive-deps": "warn",

			"no-console": "warn",

			"@typescript-eslint/no-unused-vars": [
				"warn",
				{
					argsIgnorePattern: "^_",
					varsIgnorePattern: "^_",
				},
			],

			"no-restricted-syntax": [
				"error",
				{
					selector: "ThisExpression",
					message: "Do not use 'this' in client-side code.",
				},
			],
		},
	},
]);
