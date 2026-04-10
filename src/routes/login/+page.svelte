<script lang="ts">
	import type { ActionData } from './$types';
	import { enhance } from '$app/forms';
	import { page } from '$app/stores';

	interface Props {
		form: ActionData;
	}

	let { form }: Props = $props();

	let isSubmitting = $state(false);
	let password = $state('');

	const hasError = $derived(form?.error === 'invalid_credentials');
</script>

<div class="min-h-screen flex items-center justify-center bg-base-200">
	<div class="card w-full max-w-md bg-base-100 shadow-xl">
		<div class="card-body">
			<div class="text-center mb-6">
				<h1 class="text-3xl font-bold">
					<strong class="text-baltic-blue-700">Proxy</strong>Helper
				</h1>
				<p class="text-sm opacity-70 mt-2">Panel de Administración de Proxies Squid</p>
			</div>

			<form
				method="POST"
				use:enhance={() => {
					return async ({ update }) => {
						isSubmitting = true;
						await update();
						isSubmitting = false;
					};
				}}
				class="space-y-4"
			>
				<div class="form-control">
					<label for="password" class="label">
						<span class="label-text">Contraseña de emergencia</span>
					</label>
					<input
						id="password"
						name="password"
						type="password"
						bind:value={password}
						class="input input-bordered w-full"
						placeholder="Ingresa tu contraseña"
						required
						autocomplete="current-password"
						disabled={isSubmitting}
					/>
				</div>

				{#if hasError}
					<div class="alert alert-error" role="alert">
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
						<span>Contraseña incorrecta. Intenta nuevamente.</span>
					</div>
				{/if}

				<div class="form-control mt-6">
					<button type="submit" class="btn btn-primary w-full" disabled={isSubmitting}>
						{#if isSubmitting}
							<span class="loading loading-spinner"></span>
							Iniciando sesión...
						{:else}
							Iniciar sesión
						{/if}
					</button>
				</div>
			</form>

			<div class="divider">O</div>

			<div class="text-center text-sm opacity-70">
				<p>Usa tu cuenta corporativa de Authentik para acceder.</p>
				<p class="mt-1">
					Contacta al administrador si no tienes acceso al grupo <strong>Proxy-Users</strong>.
				</p>
			</div>
		</div>
	</div>
</div>
