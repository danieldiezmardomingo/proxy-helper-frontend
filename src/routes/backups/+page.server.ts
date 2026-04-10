import type { Actions, PageServerLoad } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { listServers } from '$lib/services/api/servers';
import { listBackups, restoreBackup } from '$lib/services/api/backups';

export const load: PageServerLoad = async ({ locals, fetch, url }) => {
	if (!locals.session) {
		throw redirect(302, '/login');
	}

	const servers = await listServers(fetch, locals.session);

	// Obtener el servidor activo
	const activeServer = servers.find((s) => s.isActive) || null;

	// Obtener el tipo de recurso de la query param
	const resourceTypeParam = url.searchParams.get('resourceType');
	const validResourceTypes = ['allowed_ips', 'domains', 'passwd'];
	const resourceType = validResourceTypes.includes(resourceTypeParam || '')
		? (resourceTypeParam as 'allowed_ips' | 'domains' | 'passwd')
		: 'allowed_ips'; // Por defecto, mostrar IPs

	let backups: import('$lib/types/api').BackupDto[] = [];

	if (activeServer) {
		try {
			backups = await listBackups(fetch, locals.session, activeServer.id, resourceType);
		} catch (error) {
			console.error('Error loading backups:', error);
			backups = [];
		}
	}

	return {
		servers,
		activeServerId: activeServer?.id || null,
		activeServerName: activeServer?.name || null,
		isActive: activeServer?.isActive ?? false,
		resourceType,
		backups
	};
};

export const actions: Actions = {
	restoreBackup: async ({ request, locals, fetch }) => {
		if (!locals.session) {
			return fail(401, { error: 'No autorizado' });
		}

		const formData = await request.formData();
		const serverId = formData.get('serverId')?.toString();
		const backupId = formData.get('backupId')?.toString();

		if (!serverId || !backupId) {
			return fail(400, { error: 'Faltan datos requeridos' });
		}

		try {
			await restoreBackup(fetch, locals.session, serverId, { backupId });
			return { success: true };
		} catch (error) {
			const errorData = error as { error: { message: string; statusCode: number } };
			return fail(errorData.error.statusCode || 500, {
				error: errorData.error.message || 'Error al restaurar backup'
			});
		}
	}
};
