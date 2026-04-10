import js from '@eslint/js';
import globals from 'globals';
import pluginSvelte from 'eslint-plugin-svelte';
import svelteConfig from './svelte.config.js';
import prettierConfig from 'eslint-config-prettier';

/** @type {import('eslint').Linter.Config[]} */
export default [
	js.configs.recommended,
	...pluginSvelte.configs['flat/recommended'],
	prettierConfig,
	{
		languageOptions: {
			globals: {
				...globals.browser,
				...globals.node
			}
		}
	},
	{
		files: ['**/*.svelte'],
		languageOptions: {
			parserOptions: {
				svelteConfig
			}
		}
	},
	{
		ignores: ['.svelte-kit/', 'build/', 'dist/', 'node_modules/', '*.config.*']
	}
];
