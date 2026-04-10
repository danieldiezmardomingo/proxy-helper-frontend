import type { UserSession } from '$lib/types/session';

/**
 * Cabeceras que Authentik inyecta en las peticiones
 */
export interface AuthentikHeaders {
	'x-authentik-uid'?: string;
	'x-authentik-username'?: string;
	'x-authentik-email'?: string;
	'x-authentik-groups'?: string;
}

/**
 * Resultado del parseo de cabeceras Authentik
 */
export interface ParsedAuthentikHeaders {
	uid: string;
	username: string;
	email: string;
	groups: string[];
}

/**
 * Parsea las cabeceras HTTP de Authentik y extrae la información del usuario
 */
export function parseAuthentikHeaders(headers: AuthentikHeaders): ParsedAuthentikHeaders | null {
	const uid = headers['x-authentik-uid'];
	const username = headers['x-authentik-username'];
	const email = headers['x-authentik-email'];
	const groupsHeader = headers['x-authentik-groups'];

	// Todas las cabeceras deben estar presentes para considerar una sesión válida
	if (!uid || !username || !email || !groupsHeader) {
		return null;
	}

	// Parsear grupos (viene como string separado por comas o espacios)
	const groups = groupsHeader.split(/[\s,]+/).filter(Boolean);

	return {
		uid,
		username,
		email,
		groups
	};
}

/**
 * Verifica si el usuario pertenece al grupo requerido
 */
export function isAuthentikValid(parsed: ParsedAuthentikHeaders): boolean {
	const REQUIRED_GROUP = 'Proxy-Users';

	// El grupo es case-insensitive
	return parsed.groups.some((group) => group.toLowerCase() === REQUIRED_GROUP.toLowerCase());
}

/**
 * Crea una sesión de usuario desde cabeceras Authentik parseadas
 */
export function createAuthentikSession(parsed: ParsedAuthentikHeaders): UserSession {
	return {
		uid: parsed.uid,
		username: parsed.username,
		authType: 'authentik'
	};
}
