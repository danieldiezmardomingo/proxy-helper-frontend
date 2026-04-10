// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces

import type { UserSession } from '$lib/types/session';

declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			session: UserSession | null;
		}
		interface PageData {
			session: UserSession | null;
			backendDown: boolean;
		}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
