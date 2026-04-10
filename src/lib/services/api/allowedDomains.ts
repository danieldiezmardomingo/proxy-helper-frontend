import { apiRequest } from './client';
import type {
	AddDomainDto,
	DeleteDomainDto,
	ImportDomainsDto,
	ReplaceDomainDto
} from '$lib/types/api';
import type { SuccessMessageResponse } from '$lib/types/api';

/**
 * Lista los dominios permitidos de un servidor
 */
export async function listDomains(
	fetch: typeof globalThis.fetch,
	session: import('$lib/types/session').UserSession,
	serverId: string
): Promise<string[]> {
	return apiRequest<string[]>({
		method: 'GET',
		path: `/api/servers/${serverId}/allowed-domains`,
		session
	});
}

/**
 * Añade un dominio a la allowlist
 */
export async function addDomain(
	fetch: typeof globalThis.fetch,
	session: import('$lib/types/session').UserSession,
	serverId: string,
	dto: AddDomainDto
): Promise<SuccessMessageResponse> {
	return apiRequest<SuccessMessageResponse>({
		method: 'POST',
		path: `/api/servers/${serverId}/allowed-domains`,
		session,
		body: dto
	});
}

/**
 * Elimina un dominio de la allowlist
 */
export async function deleteDomain(
	fetch: typeof globalThis.fetch,
	session: import('$lib/types/session').UserSession,
	serverId: string,
	dto: DeleteDomainDto
): Promise<SuccessMessageResponse> {
	return apiRequest<SuccessMessageResponse>({
		method: 'DELETE',
		path: `/api/servers/${serverId}/allowed-domains`,
		session,
		body: dto
	});
}

/**
 * Importa múltiples dominios a la allowlist
 */
export async function importDomains(
	fetch: typeof globalThis.fetch,
	session: import('$lib/types/session').UserSession,
	serverId: string,
	dto: ImportDomainsDto
): Promise<SuccessMessageResponse> {
	return apiRequest<SuccessMessageResponse>({
		method: 'POST',
		path: `/api/servers/${serverId}/allowed-domains/import`,
		session,
		body: dto
	});
}

/**
 * Reemplaza un dominio por otro
 */
export async function replaceDomain(
	fetch: typeof globalThis.fetch,
	session: import('$lib/types/session').UserSession,
	serverId: string,
	dto: ReplaceDomainDto
): Promise<SuccessMessageResponse> {
	return apiRequest<SuccessMessageResponse>({
		method: 'PUT',
		path: `/api/servers/${serverId}/allowed-domains`,
		session,
		body: dto
	});
}
