import type { Actions, PageServerLoad } from './$types';
import { fail } from '@sveltejs/kit';
import {
	listServers,
	createServer,
	updateServer,
	deleteServer,
	deactivateServer
} from '$lib/services/api/servers';
import type { CreateServerDto, UpdateServerDto } from '$lib/types/api';
import { redirect } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ locals, fetch }) => {
	if (!locals.session) {
		throw redirect(302, '/login');
	}

	const servers = await listServers(fetch, locals.session);

	return {
		servers
	};
};

export const actions: Actions = {
	createServer: async ({ request, locals }) => {
		if (!locals.session) {
			return fail(401, { error: 'No autorizado' });
		}

		const formData = await request.formData();
		const data: CreateServerDto = {
			name: formData.get('name')?.toString() || '',
			description: formData.get('description')?.toString() || undefined,
			host: formData.get('host')?.toString() || '',
			sshPort: parseInt(formData.get('sshPort')?.toString() || '22'),
			sshUser: formData.get('sshUser')?.toString() || 'root',
			sshPassword: formData.get('sshPassword')?.toString() || '',
			squidPort: parseInt(formData.get('squidPort')?.toString() || '3128'),
			allowedIpsPath: formData.get('allowedIpsPath')?.toString() || undefined,
			domainsPath: formData.get('domainsPath')?.toString() || undefined,
			passwdPath: formData.get('passwdPath')?.toString() || undefined,
			squidBinPath: formData.get('squidBinPath')?.toString() || undefined
		};

		try {
			await createServer(fetch, locals.session, data);
			return { success: true };
		} catch (error) {
			const errorData = error as { error: { message: string } };
			return fail(500, { error: errorData.error.message || 'Error al crear servidor' });
		}
	},

	updateServer: async ({ request, locals }) => {
		if (!locals.session) {
			return fail(401, { error: 'No autorizado' });
		}

		const formData = await request.formData();
		const serverId = formData.get('serverId')?.toString();
		if (!serverId) {
			return fail(400, { error: 'ID de servidor requerido' });
		}

		const data: UpdateServerDto = {};
		const name = formData.get('name')?.toString();
		if (name) data.name = name;
		const description = formData.get('description')?.toString();
		if (description) data.description = description;
		const squidPort = formData.get('squidPort')?.toString();
		if (squidPort) data.squidPort = parseInt(squidPort);
		const allowedIpsPath = formData.get('allowedIpsPath')?.toString();
		if (allowedIpsPath) data.allowedIpsPath = allowedIpsPath;
		const domainsPath = formData.get('domainsPath')?.toString();
		if (domainsPath) data.domainsPath = domainsPath;
		const passwdPath = formData.get('passwdPath')?.toString();
		if (passwdPath) data.passwdPath = passwdPath;
		const squidBinPath = formData.get('squidBinPath')?.toString();
		if (squidBinPath) data.squidBinPath = squidBinPath;
		const sshPassword = formData.get('sshPassword')?.toString();
		if (sshPassword) data.sshPassword = sshPassword;

		try {
			await updateServer(fetch, locals.session, serverId, data);
			return { success: true };
		} catch (error) {
			const errorData = error as { error: { message: string } };
			return fail(500, { error: errorData.error.message || 'Error al actualizar servidor' });
		}
	},

	deleteServer: async ({ request, locals }) => {
		if (!locals.session) {
			return fail(401, { error: 'No autorizado' });
		}

		const formData = await request.formData();
		const serverId = formData.get('serverId')?.toString();
		if (!serverId) {
			return fail(400, { error: 'ID de servidor requerido' });
		}

		try {
			await deleteServer(fetch, locals.session, serverId);
			return { success: true };
		} catch (error) {
			const errorData = error as { error: { message: string } };
			return fail(500, { error: errorData.error.message || 'Error al eliminar servidor' });
		}
	},

	toggleActive: async ({ request, locals }) => {
		if (!locals.session) {
			return fail(401, { error: 'No autorizado' });
		}

		const formData = await request.formData();
		const serverId = formData.get('serverId')?.toString();
		const isActive = formData.get('isActive')?.toString() === 'true';

		if (!serverId) {
			return fail(400, { error: 'ID de servidor requerido' });
		}

		try {
			const data: UpdateServerDto = { isActive: !isActive };
			await updateServer(fetch, locals.session, serverId, data);
			return { success: true };
		} catch (error) {
			const errorData = error as { error: { message: string } };
			return fail(500, { error: errorData.error.message || 'Error al cambiar estado del servidor' });
		}
	},

	selectServer: async ({ request, locals }) => {
		if (!locals.session) {
			return fail(401, { error: 'No autorizado' });
		}

		const formData = await request.formData();
		const serverId = formData.get('serverId')?.toString();
		if (!serverId) {
			return fail(400, { error: 'ID de servidor requerido' });
		}

		// La selección se maneja en el cliente con el store
		return { success: true, selectedServerId: serverId };
	}
};
