import { defineConfig } from 'vitest/config';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { resolve } from 'node:path';

export default defineConfig({
	plugins: [svelte()],
	resolve: {
		alias: {
			$lib: resolve('./src/lib'),
			'$env/dynamic/private': resolve('./tests/mocks/env-private.ts')
		}
	},
	test: {
		globals: true,
		environment: 'jsdom',
		setupFiles: ['./tests/setup.ts'],
		exclude: ['**/node_modules/**', '**/dist/**', '**/e2e/**', '**/.svelte-kit/**'],
		coverage: {
			provider: 'v8',
			reporter: ['text', 'json', 'html'],
			exclude: ['node_modules/', 'tests/e2e/', '*.config.*', 'src/app.d.ts']
		}
	}
});
