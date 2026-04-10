import type { UserSession } from '$lib/types/session';
import { writable } from 'svelte/store';

// Solo lectura desde cliente; se hidrata desde PageData del layout
export const currentSession = writable<UserSession | null>(null);
