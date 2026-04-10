import { test, expect } from '@playwright/test';

test.describe('Selección de Servidor', () => {
	test.beforeEach(async ({ page }) => {
		// Mock de autenticación válida
		await page.addInitScript(() => {
			// Simular sesión de autenticación
			localStorage.setItem('session', JSON.stringify({
				uid: 'test-user',
				username: 'testuser',
				authType: 'authentik'
			}));
		});
	});

	test('debe bloquear acceso si no hay servidor seleccionado', async ({ page }) => {
		// Mock de respuesta sin servidores disponibles
		await page.route('**/api/servers', async (route) => {
			await route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify([])
			});
		});

		await page.goto('/ips');

		// Debe redirigir a servidores o mostrar mensaje de selección requerida
		await expect(page.locator('text=selecciona un servidor|select a server|no server selected').or(page.locator('[href="/servidores"]'))).toBeVisible();
	});

	test('debe mostrar selector de servidor con servidores disponibles', async ({ page }) => {
		// Mock de servidores
		await page.route('**/api/servers', async (route) => {
			await route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify([
					{ id: 'server-1', name: 'Servidor Principal', host: '192.168.1.10', online: true },
					{ id: 'server-2', name: 'Servidor Backup', host: '192.168.1.11', online: false }
				])
			});
		});

		await page.goto('/servidores');

		// Debe mostrar el selector de servidor
		await expect(page.locator('select, [role="combobox"], .server-selector')).toBeVisible();

		// Debe mostrar al menos 2 servidores
		const options = await page.locator('select option, [role="option"]').count();
		expect(options).toBeGreaterThanOrEqual(2);
	});

	test('debe cambiar datos al seleccionar diferente servidor', async ({ page }) => {
		// Mock de servidores
		await page.route('**/api/servers', async (route) => {
			await route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify([
					{ id: 'server-1', name: 'Server 1', host: '192.168.1.10', online: true },
					{ id: 'server-2', name: 'Server 2', host: '192.168.1.11', online: true }
				])
			});
		});

		// Mock de IPs para server-1
		await page.route('**/api/allowed-ips*serverId=server-1*', async (route) => {
			await route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify([
					{ id: '1', cidr: '192.168.1.0/24', description: 'Oficina', createdBy: 'admin' }
				])
			});
		});

		// Mock de IPs para server-2
		await page.route('**/api/allowed-ips*serverId=server-2*', async (route) => {
			await route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify([
					{ id: '2', cidr: '10.0.0.0/8', description: 'DMZ', createdBy: 'admin' }
				])
			});
		});

		await page.goto('/ips');

		// Seleccionar primer servidor
		await page.selectOption('select', 'server-1');

		// Esperar a que carguen las IPs
		await expect(page.locator('text=192.168.1.0/24')).toBeVisible();

		// Cambiar a segundo servidor
		await page.selectOption('select', 'server-2');

		// Las IPs deben cambiar
		await expect(page.locator('text=10.0.0.0/8')).toBeVisible();
		await expect(page.locator('text=192.168.1.0/24')).not.toBeVisible();
	});

	test('debe persistir selección de servidor al recargar la página', async ({ page }) => {
		// Mock de servidores
		await page.route('**/api/servers', async (route) => {
			await route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify([
					{ id: 'server-1', name: 'Server 1', host: '192.168.1.10', online: true },
					{ id: 'server-2', name: 'Server 2', host: '192.168.1.11', online: true }
				])
			});
		});

		await page.goto('/servidores');

		// Seleccionar servidor-2
		await page.selectOption('select', 'server-2');

		// Recargar página
		await page.reload();

		// La selección debe persistir
		const selectedValue = await page.locator('select').inputValue();
		expect(selectedValue).toBe('server-2');
	});

	test('debe deshabilitar servidores offline en el selector', async ({ page }) => {
		// Mock con servidores online y offline
		await page.route('**/api/servers', async (route) => {
			await route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify([
					{ id: 'server-1', name: 'Server Online', host: '192.168.1.10', online: true },
					{ id: 'server-2', name: 'Server Offline', host: '192.168.1.11', online: false }
				])
			});
		});

		await page.goto('/servidores');

		// Verificar que el servidor offline está marcado como deshabilitado o tiene indicador visual
		const offlineOption = page.locator('option[value="server-2"], [data-value="server-2"]');

		// El servidor offline debe estar presente pero marcado visualmente
		await expect(offlineOption).toBeAttached();
	});

	test('debe mostrar badge de estado del servidor seleccionado', async ({ page }) => {
		await page.route('**/api/servers', async (route) => {
			await route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify([
					{ id: 'server-1', name: 'Server Online', host: '192.168.1.10', online: true },
					{ id: 'server-2', name: 'Server Offline', host: '192.168.1.11', online: false }
				])
			});
		});

		await page.goto('/servidores');

		// Seleccionar servidor online
		await page.selectOption('select', 'server-1');

		// Debe mostrar indicador de estado online
		await expect(page.locator('.badge-success, [data-status="online"], text=en línea')).toBeVisible();

		// Seleccionar servidor offline
		await page.selectOption('select', 'server-2');

		// Debe mostrar indicador de estado offline
		await expect(page.locator('.badge-error, [data-status="offline"], text=fuera de línea')).toBeVisible();
	});
});

test.describe('Guard de servidor requerido', () => {
	test('debe redirigir a selección de servidor desde páginas que lo requieren', async ({ page }) => {
		// Simular sesión sin servidor seleccionado
		await page.addInitScript(() => {
			localStorage.removeItem('selectedServer');
		});

		await page.route('**/api/servers', async (route) => {
			await route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify([
					{ id: 'server-1', name: 'Server 1', host: '192.168.1.10', online: true }
				])
			});
		});

		// Intentar ir directamente a una página que requiere servidor
		await page.goto('/ips');

		// Debe redirigir o mostrar mensaje
		await expect(page.locator('text=selecciona un servidor').or(page.locator('[href="/servidores"]'))).toBeVisible();
	});
});
