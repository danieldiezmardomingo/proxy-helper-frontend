import { apiRequest } from './client';
import type { CreateUserDto } from '$lib/types/api';
import type { SuccessMessageResponse } from '$lib/types/api';

/**
 * Crea un nuevo usuario de proxy
 */
export async function createUser(
	fetch: typeof globalThis.fetch,
	session: import('$lib/types/session').UserSession,
	serverId: string,
	dto: CreateUserDto
): Promise<SuccessMessageResponse> {
	return apiRequest<SuccessMessageResponse>({
		method: 'POST',
		path: `/api/servers/${serverId}/users`,
		session,
		body: dto
	});
}
