import type { Actions, PageServerLoad } from './$types';
import { fail } from '@sveltejs/kit';
import { listServers } from '$lib/services/api/servers';
import { testAcl } from '$lib/services/api/aclTest';
import type { AclTestDto } from '$lib/types/api';
import type { AclTestResultDto } from '$lib/types/api';

export const load: PageServerLoad = async ({ locals, fetch }) => {
	if (!locals.session) {
		throw new Error('No autorizado');
	}

	const servers = await listServers(fetch, locals.session);

	// Obtener el servidor activo
	const activeServer = servers.find((s) => s.isActive) || null;

	return {
		servers,
		activeServerId: activeServer?.id || null,
		activeServerName: activeServer?.name || null,
		isActive: activeServer?.isActive ?? false
	};
};

export const actions: Actions = {
	testAcl: async ({ request, locals, fetch }) => {
		if (!locals.session) {
			return fail(401, { error: 'No autorizado' });
		}

		const formData = await request.formData();
		const serverId = formData.get('serverId')?.toString();
		const ip = formData.get('ip')?.toString();
		const domain = formData.get('domain')?.toString();
		const datetime = formData.get('datetime')?.toString();
		const username = formData.get('username')?.toString();

		if (!serverId || !ip || !domain || !datetime || !username) {
			return fail(400, { error: 'Faltan datos requeridos' });
		}

		// Validar formato de fecha
		const dateObj = new Date(datetime);
		if (isNaN(dateObj.getTime())) {
			return fail(400, { error: 'Formato de fecha/hora inválido' });
		}

		try {
			const dto: AclTestDto = {
				ip: ip.trim(),
				domain: domain.trim().toLowerCase(),
				datetime: dateObj.toISOString(),
				username: username.trim()
			};
			const result = await testAcl(fetch, locals.session, serverId, dto);

			return {
				success: true,
				result: result as unknown as AclTestResultDto
			};
		} catch (error) {
			const errorData = error as { error: { message: string; statusCode: number } };
			return fail(500, { error: errorData.error.message || 'Error al probar ACL' });
		}
	}
};
