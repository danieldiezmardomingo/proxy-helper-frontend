import { test, expect } from '@playwright/test';

test.describe('Autenticación Authentik', () => {
	test.beforeEach(async ({ page }) => {
		// Mock de cabeceras Authentik válidas
		await page.route('**/*', async (route) => {
			const headers = {
				'x-authentik-uid': 'test-user-123',
				'x-authentik-username': 'testuser',
				'x-authentik-email': 'test@example.com',
				'x-authentik-groups': 'Proxy-Users,Admins'
			};
			await route.continue({ headers });
		});
	});

	test('debe permitir acceso con cabeceras Authentik válidas', async ({ page }) => {
		await page.goto('/');

		// Debe redirigir a la página principal (no a login)
		await expect(page).toHaveURL(/\/(servidores|resumen)/);

		// Debe mostrar el nombre de usuario
		await expect(page.locator('text=testuser')).toBeVisible();
	});

	test('debe denegar acceso sin el grupo Proxy-Users', async ({ page }) => {
		await page.route('**/*', async (route) => {
			const headers = {
				'x-authentik-uid': 'no-group-user',
				'x-authentik-username': 'nogroup',
				'x-authentik-email': 'nogroup@example.com',
				'x-authentik-groups': 'OtherGroup,Admins'
			};
			await route.continue({ headers });
		});

		await page.goto('/');

		// Debe mostrar error de acceso denegado o redirigir
		await expect(page.locator('text=acceso denegado|403|forbidden').or(page.locator('[href="/login"]'))).toBeVisible();
	});

	test('debe denegar acceso con cabeceras parciales', async ({ page }) => {
		// Simular cabeceras incompletas (sin grupos)
		await page.route('**/*', async (route) => {
			const headers = {
				'x-authentik-uid': 'partial-user',
				'x-authentik-username': 'partial',
				'x-authentik-email': 'partial@example.com'
				// Falta x-authentik-groups
			};
			await route.continue({ headers });
		});

		await page.goto('/');

		// Debe redirigir a login o mostrar error
		await expect(page).toHaveURL(/\/login/);
	});
});

test.describe('Autenticación de Emergencia', () => {
	test('debe permitir login con contraseña de emergencia correcta', async ({ page }) => {
		await page.goto('/login');

		// Hacer click en modo emergencia
		await page.click('text=modo emergencia|emergency mode');

		// Ingresar contraseña
		await page.fill('input[type="password"]', 'emergency-password-123');

		// Submit
		await page.click('button[type="submit"], text=Ingresar');

		// Debe redirigir a la página principal
		await expect(page).toHaveURL(/\/(servidores|resumen)/);

		// Debe mostrar banner de emergencia
		await expect(page.locator('text=emergencia|emergency')).toBeVisible();
	});

	test('debe rechazar login con contraseña de emergencia incorrecta', async ({ page }) => {
		await page.goto('/login');

		// Hacer click en modo emergencia
		await page.click('text=modo emergencia|emergency mode');

		// Ingresar contraseña incorrecta
		await page.fill('input[type="password"]', 'wrong-password');

		// Submit
		await page.click('button[type="submit"], text=Ingresar');

		// Debe mostrar error de credenciales inválidas
		await expect(page.locator('text=credenciales|inválidas|incorrect')).toBeVisible();

		// Debe permanecer en login
		await expect(page).toHaveURL('/login');
	});
});

test.describe('Logout', () => {
	test('debe cerrar sesión de emergencia correctamente', async ({ page }) => {
		// Primero hacer login de emergencia (mock)
		await page.goto('/login');

		// Mock de respuesta de login exitoso
		await page.route('**/login', async (route) => {
			if (route.request().method() === 'POST') {
				await route.fulfill({
					status: 303,
					headers: {
						'Set-Cookie': 'emergency_session=valid-session; Path=/; HttpOnly; SameSite=Strict'
					}
				});
			} else {
				route.continue();
			}
		});

		// Simular sesión de emergencia establecida
		await page.addInitScript(() => {
			document.cookie = 'emergency_session=valid-session; path=/';
		});

		await page.goto('/servidores');

		// Click en logout
		await page.click('button:has-text("Salir"), a:has-text("Logout"), a:has-text("Cerrar sesión")');

		// Debe redirigir a login
		await expect(page).toHaveURL('/login');

		// La cookie de emergencia debe ser eliminada
		const cookies = await page.context().cookies();
		const emergencyCookie = cookies.find(c => c.name === 'emergency_session');
		expect(emergencyCookie).toBeUndefined();
	});
});
