import { apiRequest } from './client';
import type { BackupDto } from '$lib/types/api';
import type { RestoreBackupDto } from '$lib/types/api';
import type { SuccessMessageResponse } from '$lib/types/api';

/**
 * Lista los backups de un servidor, opcionalmente filtrados por tipo de recurso
 */
export async function listBackups(
	fetch: typeof globalThis.fetch,
	session: import('$lib/types/session').UserSession,
	serverId: string,
	resourceType: 'allowed_ips' | 'domains' | 'passwd'
): Promise<BackupDto[]> {
	const params = new URLSearchParams({ resourceType });
	return apiRequest<BackupDto[]>({
		method: 'GET',
		path: `/api/servers/${serverId}/backups?${params.toString()}`,
		session
	});
}

/**
 * Restaura un backup específico
 */
export async function restoreBackup(
	fetch: typeof globalThis.fetch,
	session: import('$lib/types/session').UserSession,
	serverId: string,
	dto: RestoreBackupDto
): Promise<SuccessMessageResponse> {
	return apiRequest<SuccessMessageResponse>({
		method: 'POST',
		path: `/api/servers/${serverId}/backups/restore`,
		session,
		body: dto
	});
}
