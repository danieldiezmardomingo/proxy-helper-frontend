import type { Toast } from '$lib/types/ui';
import { writable } from 'svelte/store';

export const toasts = writable<Toast[]>([]);
export const backendDown = writable<boolean>(false);

export function addToast(toast: Omit<Toast, 'id'>) {
	const id = Math.random().toString(36).substring(2, 9);
	toasts.update((current) => [...current, { ...toast, id }]);

	// Auto-dismiss si tiene duration
	if (toast.duration) {
		setTimeout(() => {
			toasts.update((current) => current.filter((t) => t.id !== id));
		}, toast.duration);
	}

	return id;
}

export function removeToast(id: string) {
	toasts.update((current) => current.filter((t) => t.id !== id));
}
