import type { PageServerLoad } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { listAuditEvents } from '$lib/services/api/audit';

const DEFAULT_PAGE_SIZE = 25;
const MAX_PAGE_SIZE = 100;

export const load: PageServerLoad = async ({ locals, fetch, url }) => {
	if (!locals.session) {
		throw redirect(302, '/login');
	}

	// Obtener parámetros de query
	const pageParam = url.searchParams.get('page');
	const pageSizeParam = url.searchParams.get('pageSize');
	const serverIdParam = url.searchParams.get('serverId');
	const actionParam = url.searchParams.get('action');
	const resultParam = url.searchParams.get('result');
	const fromParam = url.searchParams.get('from');
	const toParam = url.searchParams.get('to');
	const apiKeyNameParam = url.searchParams.get('apiKeyName');

	// Validar y convertir parámetros
	let page = pageParam ? parseInt(pageParam, 10) : 1;
	if (isNaN(page) || page < 1) page = 1;

	let pageSize = pageSizeParam ? parseInt(pageSizeParam, 10) : DEFAULT_PAGE_SIZE;
	if (isNaN(pageSize) || pageSize < 1) pageSize = DEFAULT_PAGE_SIZE;
	if (pageSize > MAX_PAGE_SIZE) pageSize = MAX_PAGE_SIZE;

	// Calcular offset
	const offset = (page - 1) * pageSize;

	// Construir filtros
	const filters: import('$lib/services/api/audit').AuditFilters = {
		offset,
		limit: pageSize
	};

	if (serverIdParam) filters.serverId = serverIdParam;
	if (actionParam) filters.action = actionParam;
	if (resultParam) {
		// Validar que resultParam sea uno de los valores permitidos
		if (resultParam === 'success' || resultParam === 'failure' || resultParam === 'error') {
			filters.result = resultParam;
		}
	}
	if (fromParam) filters.from = fromParam;
	if (toParam) filters.to = toParam;
	if (apiKeyNameParam) filters.apiKeyName = apiKeyNameParam;

	try {
		const events = await listAuditEvents(fetch, locals.session, filters);

		// Para calcular el total de páginas, necesitamos saber el total de registros
		// Como el API no devuelve el total, estimamos basándonos en si recibimos menos resultados que el pageSize
		const hasMore = events.length === pageSize;
		const totalPages = hasMore ? page + 1 : page;

		return {
			events,
			page,
			pageSize,
			totalPages,
			totalItems: page * pageSize + (hasMore ? 1 : 0), // Estimado
			filters: {
				serverId: serverIdParam || null,
				action: actionParam || null,
				result: resultParam || null,
				from: fromParam || null,
				to: toParam || null,
				apiKeyName: apiKeyNameParam || null
			}
		};
	} catch (error) {
		console.error('Error loading audit events:', error);
		return fail(500, { error: 'Error al cargar eventos de auditoría' });
	}
};
