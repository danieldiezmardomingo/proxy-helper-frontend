import { apiRequest } from './client';
import type { AddIpDto, DeleteIpDto, ImportIpsDto, ReplaceIpDto } from '$lib/types/api';
import type { SuccessMessageResponse } from '$lib/types/api';

/**
 * Lista las IPs permitidas de un servidor
 */
export async function listIps(
	fetch: typeof globalThis.fetch,
	session: import('$lib/types/session').UserSession,
	serverId: string
): Promise<string[]> {
	return apiRequest<string[]>({
		method: 'GET',
		path: `/api/servers/${serverId}/allowed-ips`,
		session
	});
}

/**
 * Añade una IP a la allowlist
 */
export async function addIp(
	fetch: typeof globalThis.fetch,
	session: import('$lib/types/session').UserSession,
	serverId: string,
	dto: AddIpDto
): Promise<SuccessMessageResponse> {
	return apiRequest<SuccessMessageResponse>({
		method: 'POST',
		path: `/api/servers/${serverId}/allowed-ips`,
		session,
		body: dto
	});
}

/**
 * Elimina una IP de la allowlist
 */
export async function deleteIp(
	fetch: typeof globalThis.fetch,
	session: import('$lib/types/session').UserSession,
	serverId: string,
	dto: DeleteIpDto
): Promise<SuccessMessageResponse> {
	return apiRequest<SuccessMessageResponse>({
		method: 'DELETE',
		path: `/api/servers/${serverId}/allowed-ips`,
		session,
		body: dto
	});
}

/**
 * Importa múltiples IPs a la allowlist
 */
export async function importIps(
	fetch: typeof globalThis.fetch,
	session: import('$lib/types/session').UserSession,
	serverId: string,
	dto: ImportIpsDto
): Promise<SuccessMessageResponse> {
	return apiRequest<SuccessMessageResponse>({
		method: 'POST',
		path: `/api/servers/${serverId}/allowed-ips/import`,
		session,
		body: dto
	});
}

/**
 * Reemplaza una IP por otra
 */
export async function replaceIp(
	fetch: typeof globalThis.fetch,
	session: import('$lib/types/session').UserSession,
	serverId: string,
	dto: ReplaceIpDto
): Promise<SuccessMessageResponse> {
	return apiRequest<SuccessMessageResponse>({
		method: 'PUT',
		path: `/api/servers/${serverId}/allowed-ips`,
		session,
		body: dto
	});
}
