import type { UserSession } from '$lib/types/session';
import type { ServerDto } from '$lib/types/api';
import { redirect } from '@sveltejs/kit';

/**
 * Guard que requiere una sesión activa.
 * Redirige a /login si no hay sesión.
 */
export function requireSession(session: UserSession | null, url: URL): never | null {
	if (!session) {
		throw redirect(302, '/login');
	}
	return null;
}

/**
 * Guard que requiere un servidor seleccionado.
 * Redirige a /servidores si no hay servidor seleccionado.
 */
export function requireServer(server: ServerDto | null, url: URL): never | null {
	if (!server) {
		throw redirect(302, '/servidores');
	}
	return null;
}

/**
 * Guard que solo permite acceso si el servidor está activo.
 * Útil para páginas de mutación.
 */
export function requireActiveServer(isActive: boolean): never | null {
	if (!isActive) {
		throw redirect(302, '/servidores?error=inactive');
	}
	return null;
}

/**
 * Verifica si la URL actual es pública (no requiere auth)
 */
export function isPublicPath(url: URL): boolean {
	const publicPaths = ['/login'];
	return publicPaths.some((path) => url.pathname.startsWith(path));
}
