import type { LayoutServerLoad } from './$types';
import { apiRequest } from '$lib/services/api/client';
import type { SystemStatusDto } from '$lib/types/api';
import { listServers } from '$lib/services/api/servers';

export const load: LayoutServerLoad = async ({ locals, fetch }) => {
	let backendDown = false;
	let servers: import('$lib/types/api').ServerDto[] = [];

	// Intentar health check del backend
	if (locals.session) {
		try {
			const systemStatus = await apiRequest<SystemStatusDto>({
				method: 'GET',
				path: '/api/system/status',
				session: locals.session,
				signal: AbortSignal.timeout(5000) // 5 segundos timeout
			});
			// Si llegamos aquí, el backend está up

			// Cargar lista de servidores
			servers = await listServers(fetch, locals.session);
		} catch (error) {
			// Backend caído o inaccesible
			backendDown = true;
			console.error('Backend health check failed:', error);
		}
	}

	return {
		session: locals.session,
		backendDown,
		servers
	};
};
