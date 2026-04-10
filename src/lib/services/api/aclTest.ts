import { apiRequest } from './client';
import type { AclTestDto } from '$lib/types/api';
import type { AclTestResultDto } from '$lib/types/api';

/**
 * Prueba la lógica de ACL para una combinación IP/dominio/fecha/usuario
 */
export async function testAcl(
	fetch: typeof globalThis.fetch,
	session: import('$lib/types/session').UserSession,
	serverId: string,
	dto: AclTestDto
): Promise<AclTestResultDto> {
	return apiRequest<AclTestResultDto>({
		method: 'POST',
		path: `/api/servers/${serverId}/acl-test`,
		session,
		body: dto
	});
}
