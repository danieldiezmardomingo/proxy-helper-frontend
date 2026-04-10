import type { Actions, PageServerLoad } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { listServers } from '$lib/services/api/servers';
import { createUser } from '$lib/services/api/users';
import type { CreateUserDto } from '$lib/types/api';

export const load: PageServerLoad = async ({ locals, fetch, url }) => {
	if (!locals.session) {
		throw redirect(302, '/login');
	}

	const servers = await listServers(fetch, locals.session);

	// Obtener serverId de la query param
	const serverIdParam = url.searchParams.get('serverId');
	const serverId = serverIdParam || null;

	if (!serverId) {
		return {
			servers,
			serverId: null,
			serverName: '',
			isActive: false,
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
			error: 'Servidor no encontrado'
		};
	}

	return {
		servers,
		serverId,
		serverName: server.name,
		isActive: server.isActive,
		error: null
	};
};

export const actions: Actions = {
	createUser: async ({ request, locals, fetch }) => {
		if (!locals.session) {
			return fail(401, { error: 'No autorizado' });
		}

		const formData = await request.formData();
		const serverId = formData.get('serverId')?.toString();
		const username = formData.get('username')?.toString();
		const password = formData.get('password')?.toString();
		const email = formData.get('email')?.toString();
		const validityDays = formData.get('validityDays')?.toString();

		if (!serverId || !username || !password || !email || !validityDays) {
			return fail(400, { error: 'Faltan datos requeridos' });
		}

		// Validar days sea un número válido
		const days = parseInt(validityDays, 10);
		if (isNaN(days) || days < 1 || days > 3650) {
			return fail(400, { error: 'Los días de validez deben estar entre 1 y 3650' });
		}

		try {
			const dto: CreateUserDto = {
				username: username.trim(),
				password,
				email: email.trim(),
				validityDays: days
			};
			await createUser(fetch, locals.session, serverId, dto);
			return { success: true };
		} catch (error) {
			const errorData = error as { error: { message: string; statusCode: number } };

			// Manejo específico para timeout 504
			if (errorData.error.statusCode === 504) {
				return fail(504, {
					error: 'Timeout: La operación ha tardado demasiado tiempo. El servidor puede estar sobrecargado o la conexión SSH ser lenta. Intenta nuevamente.'
				});
			}

			return fail(500, { error: errorData.error.message || 'Error al crear usuario' });
		}
	}
};
