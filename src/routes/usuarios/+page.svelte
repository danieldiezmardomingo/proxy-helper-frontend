<script lang="ts">
	import type { ActionData, PageData } from './$types';
	import { enhance } from '$app/forms';
	import { selectedServer } from '$lib/stores';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import InactiveBanner from '$lib/components/banners/InactiveBanner.svelte';
	import PasswordField from '$lib/components/forms/PasswordField.svelte';
	import PasswordStrength from '$lib/components/forms/PasswordStrength.svelte';
	import { validateEmail } from '$lib/utils/validation';

	interface Props {
		data: PageData;
		form: ActionData;
	}

	let { data, form }: Props = $props();

	let username = $state('');
	let password = $state('');
	let email = $state('');
	let validityDays = $state(30);
	let isSubmitting = $state(false);

	// Validaciones
	let usernameError = $state<string | null>(null);
	let emailError = $state<string | null>(null);
	let validityDaysError = $state<string | null>(null);

	onMount(() => {
		// Si no hay servidor seleccionado, redirigir a servidores
		if (!data.serverId && data.servers.length > 0) {
			goto('/servidores?error=select');
		}
	});

	const currentServer = $derived($selectedServer);
	const serverName = $derived(data.serverName || currentServer?.name || '');
	const isActive = $derived(data.isActive ?? currentServer?.isActive ?? true);

	function validateForm(): boolean {
		let isValid = true;

		// Username
		if (!username || username.trim() === '') {
			usernameError = 'El nombre de usuario es obligatorio';
			isValid = false;
		} else if (username.trim().length < 3) {
			usernameError = 'El nombre de usuario debe tener al menos 3 caracteres';
			isValid = false;
		} else {
			usernameError = null;
		}

		// Email
		if (!email || email.trim() === '') {
			emailError = 'El email es obligatorio';
			isValid = false;
		} else {
			const emailValidation = validateEmail(email.trim());
			if (!emailValidation.valid) {
				emailError = emailValidation.message || 'Formato de email inválido';
				isValid = false;
			} else {
				emailError = null;
			}
		}

		// Validity days
		const days = parseInt(String(validityDays), 10);
		if (isNaN(days) || days < 1 || days > 3650) {
			validityDaysError = 'Los días deben estar entre 1 y 3650';
			isValid = false;
		} else {
			validityDaysError = null;
		}

		return isValid;
	}

	function handleSubmit() {
		if (!validateForm()) {
			return;
		}

		isSubmitting = true;
	}

	function handleSuccess() {
		// Limpiar formulario
		username = '';
		password = '';
		email = '';
		validityDays = 30;
		isSubmitting = false;

		// Mostrar mensaje de éxito
		alert('Usuario creado correctamente');
	}

	function handleFieldError() {
		isSubmitting = false;
	}

	// Timeout específico
	const isTimeout = $derived(form?.error?.includes('Timeout'));

	const hasError = $derived(form?.error && !isTimeout);
	const timeoutMessage = $derived(
		form?.error || 'La operación ha tardado demasiado tiempo. El servidor puede estar sobrecargado o la conexión SSH ser lenta. Intenta nuevamente.'
	);
</script>

<div class="space-y-6">
	<div>
		<h1 class="text-3xl font-bold">Crear Usuario de Proxy</h1>
		<p class="opacity-70">
			Crea un nuevo usuario de proxy para el servidor <strong class="text-baltic-blue-700">{serverName}</strong>
		</p>
	</div>

	{#if !isActive}
		<InactiveBanner serverName={serverName} />
	{:else if data.error}
		<div class="alert alert-error" role="alert">
			<svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
			</svg>
			<span>{data.error}</span>
		</div>
	{/if}

	<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
		<!-- Formulario -->
		<div class="card bg-base-100 shadow-xl">
			<div class="card-body">
				<h3 class="card-title text-xl mb-6">Datos del Usuario</h3>

				<form
					method="POST"
					use:enhance={() => {
						return async ({ update }) => {
							handleSubmit();
							await update();

							// Verificar si hubo error o éxito
							if (form?.error) {
								handleFieldError();
							} else {
								handleSuccess();
							}
						};
					}}
					class="space-y-4"
				>
					<input type="hidden" name="serverId" value={data.serverId || ''} />

					<!-- Username -->
					<div class="form-control">
						<label for="username" class="label">
							<span class="label-text">Nombre de usuario *</span>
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
							minlength="3"
						/>
						{#if usernameError}
							<label class="label">
								<span class="label-text-alt text-error">{usernameError}</span>
							</label>
						{/if}
					</div>

					<!-- Email -->
					<div class="form-control">
						<label for="email" class="label">
							<span class="label-text">Email *</span>
						</label>
						<input
							id="email"
							name="email"
							type="email"
							class="input input-bordered"
							bind:value={email}
							placeholder="ej: juan.perez@example.com"
							disabled={isSubmitting}
							required
						/>
						{#if emailError}
							<label class="label">
								<span class="label-text-alt text-error">{emailError}</span>
							</label>
						{/if}
					</div>

					<!-- Validez en días -->
					<div class="form-control">
						<label for="validityDays" class="label">
							<span class="label-text">Validez (días) *</span>
						</label>
						<input
							id="validityDays"
							name="validityDays"
							type="number"
							class="input input-bordered"
							bind:value={validityDays}
							min="1"
							max="3650"
							disabled={isSubmitting}
							required
						/>
						{#if validityDaysError}
							<label class="label">
								<span class="label-text-alt text-error">{validityDaysError}</span>
							</label>
						{:else}
							<label class="label">
								<span class="label-text-alt">Entre 1 y 3650 días</span>
							</label>
						{/if}
					</div>

					<!-- Contraseña -->
					<div class="form-control">
						<PasswordField
							name="password"
							bind:value={password}
							label="Contraseña *"
							placeholder="Ingresa una contraseña segura"
							disabled={isSubmitting}
							required
						/>
					</div>

					<!-- Indicador de fortaleza -->
					{#if password}
						<div class="mt-4">
							<PasswordStrength password={password} />
						</div>
					{/if}

					<!-- Requisitos de contraseña -->
					<div class="alert alert-info" role="alert">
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
						<div>
							<h4 class="font-bold text-sm">Requisitos de contraseña</h4>
							<ul class="text-xs space-y-1 mt-1">
								<li>• Mínimo 8 caracteres</li>
								<li>• Al menos una mayúscula (A-Z)</li>
								<li>• Al menos una minúscula (a-z)</li>
								<li>• Al menos un número (0-9)</li>
								<li>• Carácter especial: # ? ¿ &</li>
							</ul>
						</div>
					</div>

					<!-- Submit -->
					<div class="form-control mt-6">
						<button type="submit" class="btn btn-primary w-full" disabled={isSubmitting || !isActive}>
							{#if isSubmitting}
								<span class="loading loading-spinner"></span>
								Creando usuario...
							{:else}
								Crear Usuario
							{/if}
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

		<!-- Información -->
		<div class="card bg-base-100 shadow-xl">
			<div class="card-body">
				<h3 class="card-title text-xl mb-4">Información</h3>

				<div class="space-y-4 text-sm">
					<div>
						<h4 class="font-semibold mb-2">¿Qué sucede al crear el usuario?</h4>
						<ol class="list-decimal list-inside space-y-1 opacity-70">
							<li>Se crea el usuario en el sistema</li>
							<li>Se añade al archivo de passwords de Squid</li>
							<li>El usuario queda activo inmediatamente</li>
							<li>La validez se cuenta desde la creación</li>
						</ol>
					</div>

					<div>
						<h4 class="font-semibold mb-2">Validez</h4>
						<p class="opacity-70">
							El usuario permanecerá activo durante el número de días especificados. Después de ese período, se desactivará
							automáticamente.
						</p>
					</div>

					<div>
						<h4 class="font-semibold mb-2">Timeout</h4>
						<p class="opacity-70">
							Si el servidor tarda más de 30 segundos en responder, verás un mensaje de timeout. Esto puede ocurrir si el
							servidor está sobrecargado o la conexión SSH es lenta. Intenta nuevamente.
						</p>
					</div>

					<div>
						<h4 class="font-semibold mb-2">Seguridad</h4>
						<p class="opacity-70">
							La contraseña debe cumplir los requisitos mínimos de seguridad. Se recomienda usar una contraseña fuerte con
							más de 8 caracteres para mayor seguridad.
						</p>
					</div>

					<div class="alert alert-warning" role="alert">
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
								d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
							/>
						</svg>
						<span>La contraseña se limpia después de crear el usuario. No se puede recuperar una vez enviado el formulario.</span>
					</div>
				</div>
			</div>
		</div>
	</div>
</div>
