import { apiRequest } from './client';
import type { CommandExecutionResultDto } from '$lib/types/api';

/**
 * Valida la configuración de Squid (squid -k parse)
 */
export async function validateSquid(
	fetch: typeof globalThis.fetch,
	session: import('$lib/types/session').UserSession,
	serverId: string
): Promise<CommandExecutionResultDto> {
	return apiRequest<CommandExecutionResultDto>({
		method: 'POST',
		path: `/api/servers/${serverId}/squid/validate`,
		session
	});
}

/**
 * Reconfigura Squid (squid -k reconfigure)
 */
export async function reconfigureSquid(
	fetch: typeof globalThis.fetch,
	session: import('$lib/types/session').UserSession,
	serverId: string
): Promise<CommandExecutionResultDto> {
	return apiRequest<CommandExecutionResultDto>({
		method: 'POST',
		path: `/api/servers/${serverId}/squid/reconfigure`,
		session
	});
}
