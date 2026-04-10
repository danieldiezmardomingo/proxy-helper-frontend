import { apiRequest } from './client';
import type { SystemStatusDto } from '$lib/types/api';
import type { ServerStatusDto } from '$lib/types/api';

/**
 * Obtiene el estado de salud del sistema
 * Nota: Este endpoint es público y no requiere autenticación
 */
export async function getSystemStatus(
	fetch: typeof globalThis.fetch
): Promise<SystemStatusDto> {
	// El endpoint de sistema es público, no requiere session
	return apiRequest<SystemStatusDto>({
		method: 'GET',
		path: '/api/system/status',
		session: null
	});
}

/**
 * Obtiene el estado detallado de un servidor específico
 */
export async function getServerStatus(
	fetch: typeof globalThis.fetch,
	session: import('$lib/types/session').UserSession,
	serverId: string
): Promise<ServerStatusDto> {
	return apiRequest<ServerStatusDto>({
		method: 'GET',
		path: `/api/servers/${serverId}/status`,
		session
	});
}
