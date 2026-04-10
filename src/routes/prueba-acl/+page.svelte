<script lang="ts">
	import type { ActionData, PageData } from './$types';
	import { enhance } from '$app/forms';
	import { selectedServer } from '$lib/stores';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import InactiveBanner from '$lib/components/banners/InactiveBanner.svelte';
	import StatusBadge from '$lib/components/health/StatusBadge.svelte';

	interface Props {
		data: PageData;
		form: ActionData;
	}

	let { data, form }: Props = $props();

	let ip = $state('');
	let domain = $state('');
	let datetime = $state('');
	let username = $state('');
	let isSubmitting = $state(false);
	let showTechnicalDetails = $state(false);

	// Validaciones
	let ipError = $state<string | null>(null);
	let domainError = $state<string | null>(null);
	let datetimeError = $state<string | null>(null);
	let usernameError = $state<string | null>(null);

	onMount(() => {
		// Si no hay servidor activo, redirigir a servidores
		if (!data.activeServerId && data.servers.length > 0) {
			goto('/servidores?error=select');
		}

		// Establecer fecha/hora actual por defecto
		const now = new Date();
		// Formato para input datetime-local: YYYY-MM-DDTHH:mm
		now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
		datetime = now.toISOString().slice(0, 16);
	});

	const currentServer = $derived($selectedServer);
	const serverName = $derived(data.activeServerName || currentServer?.name || '');
	const isActive = $derived(data.isActive ?? currentServer?.isActive ?? true);

	const testResult = $derived(
		form && form.result ? (form.result as unknown as AclTestResult) : null
	);
	const hasError = $derived(form?.error && !testResult);

	// Tipo para el resultado de la prueba
	type AclTestResult = {
		result: 'ALLOW' | 'DENY';
		checks: {
			user: boolean;
			ip: boolean;
			domain: boolean;
			schedule: boolean;
		};
		reason: string;
	};

	function validateForm(): boolean {
		let isValid = true;

		// IP
		if (!ip || ip.trim() === '') {
			ipError = 'La IP es obligatoria';
			isValid = false;
		} else {
			// Validación básica de IP
			const ipPattern = /^(\d{1,3}\.){3}\d{1,3}$/;
			if (!ipPattern.test(ip.trim())) {
				ipError = 'Formato de IP inválido (ej: 192.168.1.50)';
				isValid = false;
			} else {
				ipError = null;
			}
		}

		// Dominio
		if (!domain || domain.trim() === '') {
			domainError = 'El dominio es obligatorio';
			isValid = false;
		} else {
			domainError = null;
		}

		// Fecha/hora
		if (!datetime) {
			datetimeError = 'La fecha/hora es obligatoria';
			isValid = false;
		} else {
			datetimeError = null;
		}

		// Usuario
		if (!username || username.trim() === '') {
			usernameError = 'El usuario es obligatorio';
			isValid = false;
		} else {
			usernameError = null;
		}

		return isValid;
	}

	function handleSubmit() {
		if (!validateForm()) {
			return;
		}
		isSubmitting = true;
	}

	function handleClear() {
		ip = '';
		domain = '';
		username = '';
		const now = new Date();
		now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
		datetime = now.toISOString().slice(0, 16);
		showTechnicalDetails = false;
		ipError = null;
		domainError = null;
		datetimeError = null;
		usernameError = null;
	}

	// Mapear check boolean a StatusBadge status
	const boolToStatus = (value: boolean): 'online' | 'offline' => {
		return value ? 'online' : 'offline';
	};

	// Label para checks
	const checkLabels = {
		user: 'Usuario',
		ip: 'IP Permitida',
		domain: 'Dominio Permitido',
		schedule: 'Horario'
	};
</script>

<div class="space-y-6">
	<div>
		<h1 class="text-3xl font-bold">Prueba de ACL</h1>
		<p class="opacity-70">
			Evalúa si una combinación IP/dominio/fecha/usuario sería permitida por el proxy del servidor <strong
				class="text-baltic-blue-700">{serverName}</strong
			>
		</p>
	</div>

	{#if !isActive}
		<InactiveBanner serverName={serverName} />
	{/if}

	<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
		<!-- Formulario -->
		<div class="card bg-base-100 shadow-xl">
			<div class="card-body">
				<h3 class="card-title text-xl mb-6">Datos de la Prueba</h3>

				<form
					method="POST"
					use:enhance={() => {
						return async ({ update }) => {
							handleSubmit();
							await update();
							isSubmitting = false;
						};
					}}
					class="space-y-4"
				>
					<input type="hidden" name="serverId" value={data.activeServerId || ''} />

					<!-- IP -->
					<div class="form-control">
						<label for="ip" class="label">
							<span class="label-text">IP Origen *</span>
						</label>
						<input
							id="ip"
							name="ip"
							type="text"
							class="input input-bordered"
							bind:value={ip}
							placeholder="ej: 192.168.1.50"
							disabled={isSubmitting}
							required
						/>
						{#if ipError}
							<label class="label">
								<span class="label-text-alt text-error">{ipError}</span>
							</label>
						{:else}
							<label class="label">
								<span class="label-text-alt">Dirección IP del cliente</span>
							</label>
						{/if}
					</div>

					<!-- Dominio -->
					<div class="form-control">
						<label for="domain" class="label">
							<span class="label-text">Dominio Destino *</span>
						</label>
						<input
							id="domain"
							name="domain"
							type="text"
							class="input input-bordered"
							bind:value={domain}
							placeholder="ej: example.com"
							disabled={isSubmitting}
							required
						/>
						{#if domainError}
							<label class="label">
								<span class="label-text-alt text-error">{domainError}</span>
							</label>
						{:else}
							<label class="label">
								<span class="label-text-alt">Dominio a acceder (se normaliza a minúsculas)</span>
							</label>
						{/if}
					</div>

					<!-- Fecha/hora -->
					<div class="form-control">
						<label for="datetime" class="label">
							<span class="label-text">Fecha/Hora *</span>
						</label>
						<input
							id="datetime"
							name="datetime"
							type="datetime-local"
							class="input input-bordered"
							bind:value={datetime}
							disabled={isSubmitting}
							required
						/>
						{#if datetimeError}
							<label class="label">
								<span class="label-text-alt text-error">{datetimeError}</span>
							</label>
						{/if}
					</div>

					<!-- Usuario -->
					<div class="form-control">
						<label for="username" class="label">
							<span class="label-text">Usuario de Proxy *</span>
						</label>
						<input
							id="username"
							name="username"
							type="text"
							class="input input-bordered"
							bind:value={username}
							placeholder="ej: juan.perez"
							disabled={isSubmitting}
							required
						/>
						{#if usernameError}
							<label class="label">
								<span class="label-text-alt text-error">{usernameError}</span>
							</label>
						{:else}
							<label class="label">
								<span class="label-text-alt">Usuario autenticado en el proxy</span>
							</label>
						{/if}
					</div>

					<!-- Botones -->
					<div class="flex gap-2 mt-6">
						<button
							type="submit"
							class="btn btn-primary flex-1"
							disabled={isSubmitting || !isActive}
						>
							{#if isSubmitting}
								<span class="loading loading-spinner"></span>
								Probando...
							{:else}
								Probar ACL
							{/if}
						</button>
						<button type="button" class="btn btn-outline" onclick={handleClear} disabled={isSubmitting}>
							Limpiar
						</button>
					</div>
				</form>

				<!-- Errores del formulario -->
				{#if hasError}
					<div class="alert alert-error mt-4" role="alert">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="stroke-current shrink-0 h-6 w-6"
							fill="none"
							viewBox="0 0 24 24"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
							/>
						</svg>
						<span>{form?.error}</span>
					</div>
				{/if}
			</div>
		</div>

		<!-- Resultado -->
		<div class="card bg-base-100 shadow-xl">
			<div class="card-body">
				<h3 class="card-title text-xl mb-4">Resultado</h3>

				{#if testResult}
					<!-- Badge de resultado -->
					<div class="flex justify-center mb-6">
						{#if testResult.result === 'ALLOW'}
							<div class="badge badge-success badge-lg p-4 text-lg font-bold">ALLOW</div>
						{:else}
							<div class="badge badge-error badge-lg p-4 text-lg font-bold">DENY</div>
						{/if}
					</div>

					<!-- Motivo -->
					<div class="alert {testResult.result === 'ALLOW' ? 'alert-success' : 'alert-error'} mb-6">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="stroke-current shrink-0 h-6 w-6"
							fill="none"
							viewBox="0 0 24 24"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
							/>
						</svg>
						<span>{testResult.reason}</span>
					</div>

					<!-- Checks individuales -->
					<h4 class="font-semibold mb-3">Comprobaciones Individuales</h4>
					<div class="overflow-x-auto">
						<table class="table">
							<thead>
								<tr>
									<th>Check</th>
									<th>Resultado</th>
									<th>Estado</th>
								</tr>
							</thead>
							<tbody>
								{#each Object.entries(testResult.checks) as [key, value]}
									<tr>
										<td>{checkLabels[key as keyof typeof checkLabels] || key}</td>
										<td>
											<code class="font-mono">{String(value)}</code>
										</td>
										<td>
											<StatusBadge status={boolToStatus(value)} size="sm" />
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>

					<!-- Detalles técnicos -->
					<div class="mt-6">
						<button
							class="btn btn-outline btn-sm w-full"
							onclick={() => (showTechnicalDetails = !showTechnicalDetails)}
						>
							{showTechnicalDetails ? 'Ocultar' : 'Mostrar'} detalles técnicos
						</button>

						{#if showTechnicalDetails}
							<div class="mt-4 p-4 bg-base-200 rounded-lg">
								<pre class="text-xs overflow-auto">{JSON.stringify(testResult, null, 2)}</pre>
							</div>
						{/if}
					</div>
				{:else}
					<div class="alert alert-info">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="stroke-current shrink-0 h-6 w-6"
							fill="none"
							viewBox="0 0 24 24"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
							/>
						</svg>
						<span>Completa el formulario y pulsa "Probar ACL" para ver el resultado.</span>
					</div>
				{/if}
			</div>
		</div>
	</div>
</div>
