import type { Actions, PageServerLoad } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { listServers } from '$lib/services/api/servers';
import { listIps, addIp, deleteIp, importIps, replaceIp } from '$lib/services/api/allowedIps';
import type { AddIpDto, DeleteIpDto, ImportIpsDto, ReplaceIpDto } from '$lib/types/api';
import { selectedServer } from '$lib/stores';

export const load: PageServerLoad = async ({ locals, fetch, url }) => {
	if (!locals.session) {
		throw redirect(302, '/login');
	}

	const servers = await listServers(fetch, locals.session);

	// Obtener serverId de la query param o del store
	const serverIdParam = url.searchParams.get('serverId');
	const serverId = serverIdParam || null;

	if (!serverId) {
		return {
			servers,
			serverId: null,
			serverName: '',
			isActive: false,
			ips: [],
			error: 'No hay servidor seleccionado'
		};
	}

	const server = servers.find((s) => s.id === serverId);
	if (!server) {
		return {
			servers,
			serverId: null,
			serverName: '',
			isActive: false,
			ips: [],
			error: 'Servidor no encontrado'
		};
	}

	try {
		const ips = await listIps(fetch, locals.session, serverId);

		return {
			servers,
			serverId,
			serverName: server.name,
			isActive: server.isActive,
			ips,
			error: null
		};
	} catch (error) {
		const errorData = error as { error: { message: string } };
		return {
			servers,
			serverId,
			serverName: server.name,
			isActive: server.isActive,
			ips: [],
			error: errorData.error.message || 'Error al cargar IPs'
		};
	}
};

export const actions: Actions = {
	addIp: async ({ request, locals, fetch }) => {
		if (!locals.session) {
			return fail(401, { error: 'No autorizado' });
		}

		const formData = await request.formData();
		const serverId = formData.get('serverId')?.toString();
		const value = formData.get('value')?.toString();

		if (!serverId || !value) {
			return fail(400, { error: 'Faltan datos requeridos' });
		}

		try {
			const dto: AddIpDto = { value };
			await addIp(fetch, locals.session, serverId, dto);
			return { success: true };
		} catch (error) {
			const errorData = error as { error: { message: string } };
			return fail(500, { error: errorData.error.message || 'Error al añadir IP' });
		}
	},

	replaceIp: async ({ request, locals, fetch }) => {
		if (!locals.session) {
			return fail(401, { error: 'No autorizado' });
		}

		const formData = await request.formData();
		const serverId = formData.get('serverId')?.toString();
		const oldValue = formData.get('oldValue')?.toString();
		const newValue = formData.get('newValue')?.toString();

		if (!serverId || !oldValue || !newValue) {
			return fail(400, { error: 'Faltan datos requeridos' });
		}

		try {
			const dto: ReplaceIpDto = { oldValue, newValue };
			await replaceIp(fetch, locals.session, serverId, dto);
			return { success: true };
		} catch (error) {
			const errorData = error as { error: { message: string } };
			return fail(500, { error: errorData.error.message || 'Error al reemplazar IP' });
		}
	},

	deleteIp: async ({ request, locals, fetch }) => {
		if (!locals.session) {
			return fail(401, { error: 'No autorizado' });
		}

		const formData = await request.formData();
		const serverId = formData.get('serverId')?.toString();
		const value = formData.get('value')?.toString();

		if (!serverId || !value) {
			return fail(400, { error: 'Faltan datos requeridos' });
		}

		try {
			const dto: DeleteIpDto = { value };
			await deleteIp(fetch, locals.session, serverId, dto);
			return { success: true };
		} catch (error) {
			const errorData = error as { error: { message: string } };
			return fail(500, { error: errorData.error.message || 'Error al eliminar IP' });
		}
	},

	importIps: async ({ request, locals, fetch }) => {
		if (!locals.session) {
			return fail(401, { error: 'No autorizado' });
		}

		const formData = await request.formData();
		const serverId = formData.get('serverId')?.toString();
		const valuesText = formData.get('values')?.toString();

		if (!serverId || !valuesText) {
			return fail(400, { error: 'Faltan datos requeridos' });
		}

		// Procesar texto: una IP por línea, ignorar líneas vacías
		const values = valuesText
			.split('\n')
			.map((line) => line.trim())
			.filter((line) => line.length > 0);

		if (values.length === 0) {
			return fail(400, { error: 'No se proporcionaron IPs válidas' });
		}

		try {
			const dto: ImportIpsDto = { values };
			await importIps(fetch, locals.session, serverId, dto);
			return { success: true, imported: values.length };
		} catch (error) {
			const errorData = error as { error: { message: string } };
			return fail(500, { error: errorData.error.message || 'Error al importar IPs' });
		}
	}
};
