import type { UserSession } from '$lib/types/session';
import { env } from '$env/dynamic/private';
import type { ApiErrorResponse } from '$lib/types/api';

export interface ApiRequestOptions {
	method: 'GET' | 'POST' | 'PUT' | 'DELETE';
	path: string;
	session: UserSession | null;
	body?: unknown;
	signal?: AbortSignal;
}

/**
 * Ejecuta una petición al backend Nest inyectando x-api-key y cabeceras de trazabilidad.
 * Solo para uso server-side.
 */
export async function apiRequest<T>({
	method,
	path,
	session,
	body,
	signal
}: ApiRequestOptions): Promise<T> {
	const backendUrl = env.BACKEND_URL || 'http://localhost:3000';
	const apiKey = env.API_KEY || '';

	if (!apiKey) {
		throw new Error('API_KEY no configurada en variables de entorno');
	}

	const url = `${backendUrl}${path}`;

	const headers: Record<string, string> = {
		'Content-Type': 'application/json',
		'x-api-key': apiKey
	};

	// Cabeceras de trazabilidad humana (solo si hay sesión)
	if (session) {
		headers['x-actor-username'] = session.username;
		headers['x-actor-uid'] = session.uid;
		headers['x-actor-auth-type'] = session.authType;
	}

	const requestInit: RequestInit = {
		method,
		headers,
		signal
	};

	if (body) {
		requestInit.body = JSON.stringify(body);
	}

	const response = await fetch(url, requestInit);

	// Manejar errores HTTP
	if (!response.ok) {
		const errorData = (await response.json().catch(() => ({
			error: {
				statusCode: response.status,
				message: response.statusText || 'Error desconocido'
			}
		}))) as ApiErrorResponse;

		throw errorData;
	}

	return response.json() as Promise<T>;
}
