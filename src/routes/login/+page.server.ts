import type { Actions, PageServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';
import {
	verifyEmergencyPassword,
	createEmergencySession,
	setEmergencyCookie
} from '$lib/auth/emergency';

export const load: PageServerLoad = async ({ locals }) => {
	// Si ya hay sesión, redirigir a resumen
	if (locals.session) {
		throw redirect(302, '/resumen');
	}

	return {};
};

export const actions: Actions = {
	default: async ({ request, cookies }) => {
		const formData = await request.formData();
		const password = formData.get('password')?.toString();

		if (!password) {
			return { error: 'invalid_credentials' };
		}

		// Verificar contraseña de emergencia
		if (!verifyEmergencyPassword(password)) {
			return { error: 'invalid_credentials' };
		}

		// Crear sesión de emergencia
		const session = createEmergencySession();
		setEmergencyCookie(cookies, session);

		// Redirigir a resumen
		throw redirect(302, '/resumen');
	}
};
