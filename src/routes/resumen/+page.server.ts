import type { Actions, PageServerLoad } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { listServers } from '$lib/services/api/servers';
import { getServerStatus } from '$lib/services/api/servers';
import { listIps } from '$lib/services/api/allowedIps';
import { listDomains } from '$lib/services/api/allowedDomains';
import { validateSquid, reconfigureSquid } from '$lib/services/api/squid';

export const load: PageServerLoad = async ({ locals, fetch }) => {
	if (!locals.session) {
		throw redirect(302, '/login');
	}

	// Obtener lista de servidores
	const servers = await listServers(fetch, locals.session);

	// Si hay un servidor seleccionado en sessionStorage, cargar sus datos
	// Nota: Esto se maneja en el cliente con el store, pero cargamos el primero por defecto
	let serverStatus: import('$lib/types/api').ServerStatusDto | null = null;
	let ipCount = 0;
	let domainCount = 0;

	// Por defecto, usar el primer servidor activo si hay alguno
	const defaultServer = servers.find((s) => s.isActive) || servers[0];

	if (defaultServer) {
		try {
			// Cargar datos en paralelo
			const [status, ips, domains] = await Promise.all([
				getServerStatus(fetch, locals.session, defaultServer.id).catch(() => null),
				listIps(fetch, locals.session, defaultServer.id).catch(() => []),
				listDomains(fetch, locals.session, defaultServer.id).catch(() => [])
			]);

			serverStatus = status;
			ipCount = ips.length;
			domainCount = domains.length;
		} catch (error) {
			console.error('Error loading server data:', error);
		}
	}

	return {
		session: locals.session,
		servers,
		server: defaultServer || null,
		serverStatus,
		ipCount,
		domainCount
	};
};

export const actions: Actions = {
	validateSquid: async ({ request, locals, fetch }) => {
		if (!locals.session) {
			return fail(401, { error: 'No autorizado' });
		}

		const formData = await request.formData();
		const serverId = formData.get('serverId')?.toString();

		if (!serverId) {
			return fail(400, { error: 'Falta el ID del servidor' });
		}

		try {
			const result = await validateSquid(fetch, locals.session, serverId);
			return { success: true, action: 'validate', result };
		} catch (error) {
			const errorData = error as { error: { message: string; statusCode: number } };
			return fail(500, { error: errorData.error.message || 'Error al validar Squid' });
		}
	},

	reconfigureSquid: async ({ request, locals, fetch }) => {
		if (!locals.session) {
			return fail(401, { error: 'No autorizado' });
		}

		const formData = await request.formData();
		const serverId = formData.get('serverId')?.toString();

		if (!serverId) {
			return fail(400, { error: 'Falta el ID del servidor' });
		}

		try {
			const result = await reconfigureSquid(fetch, locals.session, serverId);
			return { success: true, action: 'reconfigure', result };
		} catch (error) {
			const errorData = error as { error: { message: string; statusCode: number } };
			return fail(500, { error: errorData.error.message || 'Error al reconfigurar Squid' });
		}
	}
};
