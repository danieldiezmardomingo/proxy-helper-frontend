import type { Actions, PageServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';
import { clearEmergencyCookie } from '$lib/auth/emergency';

export const load: PageServerLoad = async () => {
	// Siempre redirigir a login
	throw redirect(302, '/login');
};

export const actions: Actions = {
	default: async ({ cookies }) => {
		// Limpiar cookie de emergencia
		clearEmergencyCookie(cookies);

		// Redirigir a login
		throw redirect(302, '/login');
	}
};
