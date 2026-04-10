import type { PageServerLoad } from './$types';
import { getSystemStatus, getServerStatus } from '$lib/services/api/system';
import { listServers } from '$lib/services/api/servers';

export const load: PageServerLoad = async ({ locals, fetch }) => {
	if (!locals.session) {
		throw new Error('No autorizado');
	}

	// Obtener estado del sistema y servidores en paralelo
	const [systemStatus, servers] = await Promise.all([
		getSystemStatus(fetch).catch((err) => {
			console.error('Error obteniendo estado del sistema:', err);
			return null;
		}),
		listServers(fetch, locals.session).catch((err) => {
			console.error('Error obteniendo lista de servidores:', err);
			return [];
		})
	]);

	// Obtener el servidor activo seleccionado (el primero activo si no hay selección específica)
	const activeServer = servers.find((s) => s.isActive) || null;
	let serverStatus = null;

	if (activeServer) {
		serverStatus = await getServerStatus(fetch, locals.session, activeServer.id).catch((err) => {
			console.error(`Error obteniendo estado del servidor ${activeServer.id}:`, err);
			return null;
		});
	}

	return {
		systemStatus,
		serverStatus,
		activeServerId: activeServer?.id || null,
		activeServerName: activeServer?.name || null
	};
};
