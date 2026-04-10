import type { Actions, PageServerLoad } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { listServers } from '$lib/services/api/servers';
import { listDomains, addDomain, deleteDomain, importDomains, replaceDomain } from '$lib/services/api/allowedDomains';
import type {
	AddDomainDto,
	DeleteDomainDto,
	ImportDomainsDto,
	ReplaceDomainDto
} from '$lib/types/api';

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
			domains: [],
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
			domains: [],
			error: 'Servidor no encontrado'
		};
	}

	try {
		const domains = await listDomains(fetch, locals.session, serverId);

		return {
			servers,
			serverId,
			serverName: server.name,
			isActive: server.isActive,
			domains,
			error: null
		};
	} catch (error) {
		const errorData = error as { error: { message: string } };
		return {
			servers,
			serverId,
			serverName: server.name,
			isActive: server.isActive,
			domains: [],
			error: errorData.error.message || 'Error al cargar dominios'
		};
	}
};

export const actions: Actions = {
	addDomain: async ({ request, locals, fetch }) => {
		if (!locals.session) {
			return fail(401, { error: 'No autorizado' });
		}

		const formData = await request.formData();
		const serverId = formData.get('serverId')?.toString();
		const value = formData.get('value')?.toString();

		if (!serverId || !value) {
			return fail(400, { error: 'Faltan datos requeridos' });
		}

		// Normalizar a minúsculas
		const normalizedValue = value.toLowerCase().trim();

		try {
			const dto: AddDomainDto = { value: normalizedValue };
			await addDomain(fetch, locals.session, serverId, dto);
			return { success: true };
		} catch (error) {
			const errorData = error as { error: { message: string } };
			return fail(500, { error: errorData.error.message || 'Error al añadir dominio' });
		}
	},

	replaceDomain: async ({ request, locals, fetch }) => {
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

		// Normalizar a minúsculas
		const normalizedOldValue = oldValue.toLowerCase().trim();
		const normalizedNewValue = newValue.toLowerCase().trim();

		try {
			const dto: ReplaceDomainDto = { oldValue: normalizedOldValue, newValue: normalizedNewValue };
			await replaceDomain(fetch, locals.session, serverId, dto);
			return { success: true };
		} catch (error) {
			const errorData = error as { error: { message: string } };
			return fail(500, { error: errorData.error.message || 'Error al reemplazar dominio' });
		}
	},

	deleteDomain: async ({ request, locals, fetch }) => {
		if (!locals.session) {
			return fail(401, { error: 'No autorizado' });
		}

		const formData = await request.formData();
		const serverId = formData.get('serverId')?.toString();
		const value = formData.get('value')?.toString();

		if (!serverId || !value) {
			return fail(400, { error: 'Faltan datos requeridos' });
		}

		// Normalizar a minúsculas
		const normalizedValue = value.toLowerCase().trim();

		try {
			const dto: DeleteDomainDto = { value: normalizedValue };
			await deleteDomain(fetch, locals.session, serverId, dto);
			return { success: true };
		} catch (error) {
			const errorData = error as { error: { message: string } };
			return fail(500, { error: errorData.error.message || 'Error al eliminar dominio' });
		}
	},

	importDomains: async ({ request, locals, fetch }) => {
		if (!locals.session) {
			return fail(401, { error: 'No autorizado' });
		}

		const formData = await request.formData();
		const serverId = formData.get('serverId')?.toString();
		const valuesText = formData.get('values')?.toString();

		if (!serverId || !valuesText) {
			return fail(400, { error: 'Faltan datos requeridos' });
		}

		// Procesar texto: un dominio por línea, ignorar líneas vacías, normalizar a minúsculas
		const values = valuesText
			.split('\n')
			.map((line) => line.toLowerCase().trim())
			.filter((line) => line.length > 0);

		if (values.length === 0) {
			return fail(400, { error: 'No se proporcionaron dominios válidos' });
		}

		try {
			const dto: ImportDomainsDto = { values };
			await importDomains(fetch, locals.session, serverId, dto);
			return { success: true, imported: values.length };
		} catch (error) {
			const errorData = error as { error: { message: string } };
			return fail(500, { error: errorData.error.message || 'Error al importar dominios' });
		}
	}
};
