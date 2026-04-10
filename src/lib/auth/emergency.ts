import type { UserSession } from '$lib/types/session';
import type { Cookies } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';

const EMERGENCY_SESSION_COOKIE = 'emergency_session';
const EMERGENCY_SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 días en segundos

/**
 * Verifica si la contraseña proporcionada coincide con la de emergencia
 */
export function verifyEmergencyPassword(password: string): boolean {
	const emergencyPassword = env.EMERGENCY_PASSWORD || '';
	return password === emergencyPassword;
}

/**
 * Crea una sesión de usuario de emergencia
 */
export function createEmergencySession(): UserSession {
	return {
		uid: 'emergency-user',
		username: 'admin_emergencia',
		authType: 'emergency'
	};
}

/**
 * Establece la cookie de sesión de emergencia
 */
export function setEmergencyCookie(cookies: Cookies, session: UserSession): void {
	cookies.set(EMERGENCY_SESSION_COOKIE, JSON.stringify(session), {
		httpOnly: true,
		secure: import.meta.env.PROD, // Solo HTTPS en producción
		sameSite: 'strict',
		path: '/',
		maxAge: EMERGENCY_SESSION_MAX_AGE
	});
}

/**
 * Limpia la cookie de sesión de emergencia
 */
export function clearEmergencyCookie(cookies: Cookies): void {
	cookies.delete(EMERGENCY_SESSION_COOKIE, {
		path: '/'
	});
}

/**
 * Parsea la cookie de sesión de emergencia
 */
export function parseEmergencyCookie(cookieHeader: string | null): UserSession | null {
	if (!cookieHeader) {
		return null;
	}

	try {
		const session = JSON.parse(cookieHeader) as UserSession;
		// Verificar que es una sesión de emergencia
		if (session.authType === 'emergency') {
			return session;
		}
		return null;
	} catch {
		return null;
	}
}
