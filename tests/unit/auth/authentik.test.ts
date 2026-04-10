import { describe, it, expect } from 'vitest';
import {
	parseAuthentikHeaders,
	isAuthentikValid,
	createAuthentikSession,
	type AuthentikHeaders
} from '$lib/auth/authentik';

describe('parseAuthentikHeaders', () => {
	it('debe parsear cabeceras válidas correctamente', () => {
		const headers: AuthentikHeaders = {
			'x-authentik-uid': '12345',
			'x-authentik-username': 'testuser',
			'x-authentik-email': 'test@example.com',
			'x-authentik-groups': 'Proxy-Users,Admins'
		};

		const result = parseAuthentikHeaders(headers);

		expect(result).not.toBeNull();
		expect(result?.uid).toBe('12345');
		expect(result?.username).toBe('testuser');
		expect(result?.email).toBe('test@example.com');
		expect(result?.groups).toEqual(['Proxy-Users', 'Admins']);
	});

	it('debe retornar null si falta alguna cabecera requerida', () => {
		const headersWithoutUid: AuthentikHeaders = {
			'x-authentik-username': 'testuser',
			'x-authentik-email': 'test@example.com',
			'x-authentik-groups': 'Proxy-Users'
		};

		expect(parseAuthentikHeaders(headersWithoutUid)).toBeNull();
	});

	it('debe retornar null si no hay grupos', () => {
		const headersWithoutGroups: AuthentikHeaders = {
			'x-authentik-uid': '12345',
			'x-authentik-username': 'testuser',
			'x-authentik-email': 'test@example.com',
			'x-authentik-groups': ''
		};

		expect(parseAuthentikHeaders(headersWithoutGroups)).toBeNull();
	});

	it('debe parsear grupos separados por espacios', () => {
		const headers: AuthentikHeaders = {
			'x-authentik-uid': '12345',
			'x-authentik-username': 'testuser',
			'x-authentik-email': 'test@example.com',
			'x-authentik-groups': 'Proxy-Users Admins Developers'
		};

		const result = parseAuthentikHeaders(headers);

		expect(result?.groups).toEqual(['Proxy-Users', 'Admins', 'Developers']);
	});

	it('debe parsear grupos separados por comas y espacios mixtos', () => {
		const headers: AuthentikHeaders = {
			'x-authentik-uid': '12345',
			'x-authentik-username': 'testuser',
			'x-authentik-email': 'test@example.com',
			'x-authentik-groups': 'Proxy-Users, Admins,Developers'
		};

		const result = parseAuthentikHeaders(headers);

		expect(result?.groups).toEqual(['Proxy-Users', 'Admins', 'Developers']);
	});
});

describe('isAuthentikValid', () => {
	it('debe retornar true si el usuario tiene el grupo Proxy-Users (exacto)', () => {
		const parsed = {
			uid: '12345',
			username: 'testuser',
			email: 'test@example.com',
			groups: ['Proxy-Users', 'Admins']
		};

		expect(isAuthentikValid(parsed)).toBe(true);
	});

	it('debe retornar true si el usuario tiene el grupo proxy-users (case-insensitive)', () => {
		const parsed = {
			uid: '12345',
			username: 'testuser',
			email: 'test@example.com',
			groups: ['proxy-users', 'Admins']
		};

		expect(isAuthentikValid(parsed)).toBe(true);
	});

	it('debe retornar true si el usuario tiene el grupo PROXY-USERS (uppercase)', () => {
		const parsed = {
			uid: '12345',
			username: 'testuser',
			email: 'test@example.com',
			groups: ['PROXY-USERS', 'Admins']
		};

		expect(isAuthentikValid(parsed)).toBe(true);
	});

	it('debe retornar false si el usuario no tiene el grupo Proxy-Users', () => {
		const parsed = {
			uid: '12345',
			username: 'testuser',
			email: 'test@example.com',
			groups: ['Admins', 'Developers']
		};

		expect(isAuthentikValid(parsed)).toBe(false);
	});

	it('debe retornar false si el usuario no tiene grupos', () => {
		const parsed = {
			uid: '12345',
			username: 'testuser',
			email: 'test@example.com',
			groups: []
		};

		expect(isAuthentikValid(parsed)).toBe(false);
	});
});

describe('createAuthentikSession', () => {
	it('debe crear una sesión de usuario con authType authentik', () => {
		const parsed = {
			uid: '12345',
			username: 'testuser',
			email: 'test@example.com',
			groups: ['Proxy-Users']
		};

		const session = createAuthentikSession(parsed);

		expect(session.uid).toBe('12345');
		expect(session.username).toBe('testuser');
		expect(session.authType).toBe('authentik');
	});

	it('debe crear una sesión sin incluir email ni grupos', () => {
		const parsed = {
			uid: '12345',
			username: 'testuser',
			email: 'test@example.com',
			groups: ['Proxy-Users', 'Admins']
		};

		const session = createAuthentikSession(parsed);

		// La sesión solo debe tener uid, username y authType
		expect(session).toEqual({
			uid: '12345',
			username: 'testuser',
			authType: 'authentik'
		});
		expect(session).not.toHaveProperty('email');
		expect(session).not.toHaveProperty('groups');
	});
});
