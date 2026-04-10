import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { listIps, addIp, deleteIp, importIps, replaceIp } from '$lib/services/api/allowedIps';
import type { UserSession } from '$lib/types/session';

describe('listIps', () => {
	beforeEach(() => {
		vi.stubGlobal('fetch', vi.fn());
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('debe retornar lista de IPs permitidas como strings', async () => {
		const mockIps = [
			'192.168.1.0/24',
			'10.0.0.0/8',
			'172.16.0.0/16'
		];

		(globalThis.fetch as any).mockResolvedValueOnce({
			ok: true,
			json: async () => mockIps
		});

		const mockSession: UserSession = {
			uid: '123',
			username: 'admin',
			authType: 'authentik'
		};

		const result = await listIps(globalThis.fetch, mockSession, 'server-123');

		expect(result).toEqual(mockIps);
		expect(globalThis.fetch).toHaveBeenCalledWith(
			expect.stringContaining('/api/servers/server-123/allowed-ips'),
			expect.objectContaining({
				method: 'GET',
				headers: expect.objectContaining({
					'x-api-key': expect.any(String),
					'x-actor-uid': '123',
					'x-actor-username': 'admin',
					'x-actor-auth-type': 'authentik'
				})
			})
		);
	});

	it('debe incluir headers de autenticación y auditoría', async () => {
		(globalThis.fetch as any).mockResolvedValueOnce({
			ok: true,
			json: async () => []
		});

		const mockSession: UserSession = {
			uid: 'user-123',
			username: 'testuser',
			authType: 'authentik'
		};

		await listIps(globalThis.fetch, mockSession, 'server-1');

		const callArgs = (globalThis.fetch as any).mock.calls[0];
		expect(callArgs[1]).toMatchObject({
			headers: expect.objectContaining({
				'x-actor-uid': 'user-123',
				'x-actor-username': 'testuser',
				'x-actor-auth-type': 'authentik'
			})
		});
	});

	it('debe lanzar error si la respuesta no es ok', async () => {
		(globalThis.fetch as any).mockResolvedValueOnce({
			ok: false,
			status: 500,
			json: async () => ({ error: { message: 'Internal server error' } })
		});

		const mockSession: UserSession = {
			uid: '123',
			username: 'admin',
			authType: 'authentik'
		};

		await expect(listIps(globalThis.fetch, mockSession, 'server-1')).rejects.toThrow();
	});
});

describe('addIp', () => {
	beforeEach(() => {
		vi.stubGlobal('fetch', vi.fn());
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('debe añadir una nueva IP a la allowlist', async () => {
		const newIp = {
			value: '192.168.2.0/24',
			description: 'Nueva subnet'
		};

		const mockResponse = {
			success: true,
			message: 'IP añadida correctamente'
		};

		(globalThis.fetch as any).mockResolvedValueOnce({
			ok: true,
			json: async () => mockResponse
		});

		const mockSession: UserSession = {
			uid: '123',
			username: 'admin',
			authType: 'authentik'
		};

		const result = await addIp(globalThis.fetch, mockSession, 'server-123', newIp);

		expect(result).toEqual(mockResponse);
		expect(globalThis.fetch).toHaveBeenCalledWith(
			expect.stringContaining('/api/servers/server-123/allowed-ips'),
			expect.objectContaining({
				method: 'POST',
				body: expect.stringContaining('"cidr":"192.168.2.0/24"')
			})
		);
	});

	it('debe incluir headers de auditoría al añadir IP', async () => {
		(globalThis.fetch as any).mockResolvedValueOnce({
			ok: true,
			json: async () => ({ success: true })
		});

		const mockSession: UserSession = {
			uid: 'user-123',
			username: 'testuser',
			authType: 'authentik'
		};

		await addIp(globalThis.fetch, mockSession, 'server-1', { value: '10.0.0.0/8' });

		const callArgs = (globalThis.fetch as any).mock.calls[0];
		expect(callArgs[1]).toMatchObject({
			headers: expect.objectContaining({
				'x-actor-uid': 'user-123',
				'x-actor-username': 'testuser',
				'x-actor-auth-type': 'authentik'
			})
		});
	});
});

describe('deleteIp', () => {
	beforeEach(() => {
		vi.stubGlobal('fetch', vi.fn());
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('debe eliminar una IP de la allowlist', async () => {
		const deleteDto = {
			value: '192.168.1.0/24'
		};

		(globalThis.fetch as any).mockResolvedValueOnce({
			ok: true,
			json: async () => ({ success: true, message: 'IP eliminada' })
		});

		const mockSession: UserSession = {
			uid: '123',
			username: 'admin',
			authType: 'authentik'
		};

		await deleteIp(globalThis.fetch, mockSession, 'server-123', deleteDto);

		expect(globalThis.fetch).toHaveBeenCalledWith(
			expect.stringContaining('/api/servers/server-123/allowed-ips'),
			expect.objectContaining({
				method: 'DELETE',
				body: expect.stringContaining('"cidr":"192.168.1.0/24"')
			})
		);
	});

	it('debe incluir headers de auditoría en la eliminación', async () => {
		(globalThis.fetch as any).mockResolvedValueOnce({
			ok: true,
			json: async () => ({ success: true })
		});

		const mockSession: UserSession = {
			uid: 'user-456',
			username: 'deleteuser',
			authType: 'emergency'
		};

		await deleteIp(globalThis.fetch, mockSession, 'server-1', { value: '10.0.0.0/8' });

		const callArgs = (globalThis.fetch as any).mock.calls[0];
		expect(callArgs[1]).toMatchObject({
			headers: expect.objectContaining({
				'x-actor-uid': 'user-456',
				'x-actor-username': 'deleteuser',
				'x-actor-auth-type': 'emergency'
			})
		});
	});
});

describe('importIps', () => {
	beforeEach(() => {
		vi.stubGlobal('fetch', vi.fn());
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('debe importar múltiples IPs a la allowlist', async () => {
		const importDto = {
			values: ['192.168.1.0/24', '10.0.0.0/8', '172.16.0.0/16']
		};

		(globalThis.fetch as any).mockResolvedValueOnce({
			ok: true,
			json: async () => ({ success: true, message: '3 IPs importadas' })
		});

		const mockSession: UserSession = {
			uid: '123',
			username: 'admin',
			authType: 'authentik'
		};

		await importIps(globalThis.fetch, mockSession, 'server-123', importDto);

		expect(globalThis.fetch).toHaveBeenCalledWith(
			expect.stringContaining('/api/servers/server-123/allowed-ips/import'),
			expect.objectContaining({
				method: 'POST'
			})
		);
	});
});

describe('replaceIp', () => {
	beforeEach(() => {
		vi.stubGlobal('fetch', vi.fn());
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('debe reemplazar una IP existente por otra', async () => {
		const replaceDto = {
			oldValue: '192.168.1.0/24',
			newValue: '192.168.2.0/24'
		};

		(globalThis.fetch as any).mockResolvedValueOnce({
			ok: true,
			json: async () => ({ success: true, message: 'IP reemplazada' })
		});

		const mockSession: UserSession = {
			uid: '123',
			username: 'admin',
			authType: 'authentik'
		};

		await replaceIp(globalThis.fetch, mockSession, 'server-123', replaceDto);

		expect(globalThis.fetch).toHaveBeenCalledWith(
			expect.stringContaining('/api/servers/server-123/allowed-ips'),
			expect.objectContaining({
				method: 'PUT',
				body: expect.stringContaining('"oldValue":"192.168.1.0/24"')
			})
		);
	});

	it('debe incluir headers de auditoría al reemplazar IP', async () => {
		(globalThis.fetch as any).mockResolvedValueOnce({
			ok: true,
			json: async () => ({ success: true })
		});

		const mockSession: UserSession = {
			uid: 'user-789',
			username: 'replaceuser',
			authType: 'authentik'
		};

		await replaceIp(globalThis.fetch, mockSession, 'server-1', {
			oldValue: '10.0.0.0/8',
			newValue: '10.0.1.0/24'
		});

		const callArgs = (globalThis.fetch as any).mock.calls[0];
		expect(callArgs[1]).toMatchObject({
			headers: expect.objectContaining({
				'x-actor-uid': 'user-789',
				'x-actor-username': 'replaceuser',
				'x-actor-auth-type': 'authentik'
			})
		});
	});
});
