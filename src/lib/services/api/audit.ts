	import { apiRequest } from './client';
	import type { AuditEventDto, AuditFilters as ApiAuditFilters } from '$lib/types/api';

	export interface AuditFilters {
		serverId?: string;
		action?: string;
		result?: 'success' | 'failure' | 'error';
		from?: string; // ISO 8601
		to?: string; // ISO 8601
		apiKeyName?: string;
		offset?: number;
		limit?: number;
	}

	/**
	 * Lista eventos de auditoría con filtros opcionales
	 */
	export async function listAuditEvents(
		fetch: typeof globalThis.fetch,
		session: import('$lib/types/session').UserSession,
		filters: AuditFilters
	): Promise<AuditEventDto[]> {
		const params = new URLSearchParams();

		if (filters.serverId) params.append('serverId', filters.serverId);
		if (filters.action) params.append('action', filters.action);
		if (filters.result) params.append('result', filters.result);
		if (filters.from) params.append('from', filters.from);
		if (filters.to) params.append('to', filters.to);
		if (filters.apiKeyName) params.append('apiKeyName', filters.apiKeyName);
		if (filters.offset !== undefined) params.append('offset', filters.offset.toString());
		if (filters.limit !== undefined) params.append('limit', filters.limit.toString());

		const queryString = params.toString();
		return apiRequest<AuditEventDto[]>({
			method: 'GET',
			path: `/api/audit${queryString ? `?${queryString}` : ''}`,
			session
		});
	}
