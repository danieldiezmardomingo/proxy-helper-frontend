import { apiRequest } from './client';
import type {
	ServerDto,
	CreateServerDto,
	UpdateServerDto,
	ServerStatusDto
} from '$lib/types/api';
import type { SuccessMessageResponse } from '$lib/types/api';

/**
 * Lista todos los servidores del sistema
 */
export async function listServers(
	fetch: typeof globalThis.fetch,
	session: import('$lib/types/session').UserSession
): Promise<ServerDto[]> {
	return apiRequest<ServerDto[]>({
		method: 'GET',
		path: '/api/servers',
		session
	});
}

/**
 * Crea un nuevo servidor
 */
export async function createServer(
	fetch: typeof globalThis.fetch,
	session: import('$lib/types/session').UserSession,
	dto: CreateServerDto
): Promise<ServerDto> {
	return apiRequest<ServerDto>({
		method: 'POST',
		path: '/api/servers',
		session,
		body: dto
	});
}

/**
 * Obtiene los detalles de un servidor específico
 */
export async function getServer(
	fetch: typeof globalThis.fetch,
	session: import('$lib/types/session').UserSession,
	serverId: string
): Promise<ServerDto> {
	return apiRequest<ServerDto>({
		method: 'GET',
		path: `/api/servers/${serverId}`,
		session
	});
}

/**
 * Actualiza un servidor existente
 */
export async function updateServer(
	fetch: typeof globalThis.fetch,
	session: import('$lib/types/session').UserSession,
	serverId: string,
	dto: UpdateServerDto
): Promise<ServerDto> {
	return apiRequest<ServerDto>({
		method: 'PUT',
		path: `/api/servers/${serverId}`,
		session,
		body: dto
	});
}

/**
 * Elimina un servidor
 */
export async function deleteServer(
	fetch: typeof globalThis.fetch,
	session: import('$lib/types/session').UserSession,
	serverId: string
): Promise<SuccessMessageResponse> {
	return apiRequest<SuccessMessageResponse>({
		method: 'DELETE',
		path: `/api/servers/${serverId}`,
		session
	});
}

/**
 * Desactiva un servidor
 */
export async function deactivateServer(
	fetch: typeof globalThis.fetch,
	session: import('$lib/types/session').UserSession,
	serverId: string
): Promise<SuccessMessageResponse> {
	return apiRequest<SuccessMessageResponse>({
		method: 'POST',
		path: `/api/servers/${serverId}/deactivate`,
		session
	});
}

/**
 * Obtiene el estado de un servidor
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
