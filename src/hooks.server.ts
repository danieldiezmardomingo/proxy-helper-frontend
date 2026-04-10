import type { Handle } from '@sveltejs/kit';
import {
	parseAuthentikHeaders,
	isAuthentikValid,
	createAuthentikSession
} from '$lib/auth/authentik';
import {
	parseEmergencyCookie,
	createEmergencySession,
	setEmergencyCookie,
	clearEmergencyCookie
} from '$lib/auth/emergency';
import type { UserSession } from '$lib/types/session';

export const handle: Handle = async ({ event, resolve }) => {
	const headers = event.request.headers;
	const session = await getSession(event);

	// Propagar sesión a event.locals para uso en load functions
	event.locals.session = session;

	const response = await resolve(event);

	// Si estamos en una acción de login y se crea una sesión de emergencia
	if (event.url.pathname === '/login' && event.request.method === 'POST') {
		const formData = await event.request.formData().catch(() => null);
		if (formData) {
			const password = formData.get('password')?.toString();
			if (password) {
				const emergencySession = createEmergencySession();
				setEmergencyCookie(event.cookies, emergencySession);
			}
		}
	}

	return response;
};

/**
 * Determina la sesión del usuario basándose en:
 * 1. Cabeceras Authentik (prioridad)
 * 2. Cookie de sesión de emergencia
 * 3. Sin sesión
 */
async function getSession(event: import('@sveltejs/kit').RequestEvent): Promise<UserSession | null> {
	// 1. Intentar autenticación Authentik
	const authentikParsed = parseAuthentikHeaders({
		'x-authentik-uid': event.request.headers.get('x-authentik-uid') || undefined,
		'x-authentik-username': event.request.headers.get('x-authentik-username') || undefined,
		'x-authentik-email': event.request.headers.get('x-authentik-email') || undefined,
		'x-authentik-groups': event.request.headers.get('x-authentik-groups') || undefined
	});

	if (authentikParsed) {
		if (isAuthentikValid(authentikParsed)) {
			return createAuthentikSession(authentikParsed);
		}
		// Cabeceras parciales = sesión inválida (ej: usuario existe pero no está en el grupo)
		return null;
	}

	// 2. Intentar cookie de emergencia
	const emergencyCookie = event.cookies.get('emergency_session');
	if (emergencyCookie) {
		return parseEmergencyCookie(emergencyCookie);
	}

	// 3. Sin sesión
	return null;
}
