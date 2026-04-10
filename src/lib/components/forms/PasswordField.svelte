<script lang="ts">
	interface Props {
		value: string;
		name?: string;
		id?: string;
		placeholder?: string;
		disabled?: boolean;
		required?: boolean;
		label?: string;
	}

	let { value = $bindable(), name = 'password', id = name, placeholder = '', disabled = false, required = false, label }: Props =
		$props();

	let showPassword = $state(false);

	const inputType = $derived(showPassword ? 'text' : 'password');

	function toggleVisibility() {
		showPassword = !showPassword;
	}
</script>

{#if label}
	<label class="label" for={id}>
		<span class="label-text">{label}</span>
	</label>
{/if}

<div class="join w-full">
	<input
		{id}
		{name}
		type={inputType}
		bind:value
		class="input input-bordered join-item flex-1"
		{placeholder}
		{disabled}
		{required}
		autocomplete="new-password"
	/>
	<button
		type="button"
		class="btn btn-neutral join-item"
		onclick={toggleVisibility}
		aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
	>
		{#if showPassword}
			<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2"
					d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
				/>
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2"
					d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
				/>
			</svg>
		{:else}
			<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2"
					d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
				/>
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2"
					d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
				/>
			</svg>
		{/if}
	</button>
</div>
