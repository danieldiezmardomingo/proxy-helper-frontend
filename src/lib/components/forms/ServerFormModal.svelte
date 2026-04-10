<script lang="ts">
	import type { ServerDto, CreateServerDto, UpdateServerDto } from '$lib/types/api';

	interface Props {
		open: boolean;
		server?: ServerDto | null;
		onClose: () => void;
		onSave: (data: CreateServerDto | UpdateServerDto) => void;
		isSubmitting?: boolean;
	}

	let { open, server, onClose, onSave, isSubmitting = false }: Props = $props();

	const isEditing = $derived(server !== null && server !== undefined);

	// Form state - initial values from server prop
	let name = $state('');
	let description = $state('');
	let host = $state('');
	let sshPort = $state(22);
	let sshUser = $state('root');
	let sshPassword = $state('');
	let squidPort = $state(3128);
	let allowedIpsPath = $state('/etc/squid/allowed_ips.conf');
	let domainsPath = $state('/etc/squid/allowed_domains.conf');
	let passwdPath = $state('/etc/squid/passwd');
	let squidBinPath = $state('/usr/sbin/squid');

	// Sync with server prop when it changes
	$effect(() => {
		if (server) {
			name = server.name;
			description = server.description || '';
			host = server.host;
			sshPort = server.sshPort;
			sshUser = server.sshUser;
			squidPort = server.squidPort;
			allowedIpsPath = server.allowedIpsPath || '/etc/squid/allowed_ips.conf';
			domainsPath = server.domainsPath || '/etc/squid/allowed_domains.conf';
			passwdPath = server.passwdPath || '/etc/squid/passwd';
			squidBinPath = server.squidBinPath || '/usr/sbin/squid';
			sshPassword = '';
		}
	});

	function handleSubmit() {
		const data = isEditing
			? ({
					name: name || undefined,
					description: description || undefined,
					squidPort: squidPort || undefined,
					allowedIpsPath: allowedIpsPath || undefined,
					domainsPath: domainsPath || undefined,
					passwdPath: passwdPath || undefined,
					squidBinPath: squidBinPath || undefined,
					sshPassword: sshPassword || undefined
				} satisfies UpdateServerDto)
			: ({
					name,
					description,
					host,
					sshPort,
					sshUser,
					sshPassword,
					squidPort,
					allowedIpsPath,
					domainsPath,
					passwdPath,
					squidBinPath
				} satisfies CreateServerDto);

		onSave(data);
	}

	function handleClose() {
		// Reset form
		name = server?.name || '';
		description = server?.description || '';
		host = server?.host || '';
		sshPort = server?.sshPort || 22;
		sshUser = server?.sshUser || 'root';
		sshPassword = '';
		squidPort = server?.squidPort || 3128;
		allowedIpsPath = server?.allowedIpsPath || '/etc/squid/allowed_ips.conf';
		domainsPath = server?.domainsPath || '/etc/squid/allowed_domains.conf';
		passwdPath = server?.passwdPath || '/etc/squid/passwd';
		squidBinPath = server?.squidBinPath || '/usr/sbin/squid';

		onClose();
	}
</script>

{#if open}
	<div class="modal modal-open">
		<div class="modal-box max-w-2xl">
			<h3 class="font-bold text-lg">
				{isEditing ? 'Editar Servidor' : 'Nuevo Servidor'}
			</h3>

			<div class="py-4 space-y-4 max-h-[70vh] overflow-y-auto">
				<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
					<div class="form-control">
						<label for="name" class="label">
							<span class="label-text">Nombre *</span>
						</label>
						<input
							id="name"
							type="text"
							class="input input-bordered"
							bind:value={name}
							required
							disabled={isSubmitting}
						/>
					</div>

					<div class="form-control">
						<label for="host" class="label">
							<span class="label-text">Host *</span>
						</label>
						<input
							id="host"
							type="text"
							class="input input-bordered"
							bind:value={host}
							placeholder="ej: 192.168.1.100"
							required
							disabled={isEditing || isSubmitting}
						/>
						{#if isEditing}
							<label class="label">
								<span class="label-text-alt text-warning">El host no se puede modificar</span>
							</label>
						{/if}
					</div>

					<div class="form-control">
						<label for="sshPort" class="label">
							<span class="label-text">Puerto SSH</span>
						</label>
						<input
							id="sshPort"
							type="number"
							class="input input-bordered"
							bind:value={sshPort}
							disabled={isEditing || isSubmitting}
						/>
						{#if isEditing}
							<label class="label">
								<span class="label-text-alt text-warning">El puerto SSH no se puede modificar</span>
							</label>
						{/if}
					</div>

					<div class="form-control">
						<label for="sshUser" class="label">
							<span class="label-text">Usuario SSH</span>
						</label>
						<input
							id="sshUser"
							type="text"
							class="input input-bordered"
							bind:value={sshUser}
							disabled={isEditing || isSubmitting}
						/>
						{#if isEditing}
							<label class="label">
								<span class="label-text-alt text-warning">El usuario SSH no se puede modificar</span>
							</label>
						{/if}
					</div>

					{#if !isEditing}
						<div class="form-control">
							<label for="sshPassword" class="label">
								<span class="label-text">Contraseña SSH *</span>
							</label>
							<input
								id="sshPassword"
								type="password"
								class="input input-bordered"
								bind:value={sshPassword}
								required
								disabled={isSubmitting}
							/>
						</div>
					{:else}
						<div class="form-control">
							<label for="sshPassword" class="label">
								<span class="label-text">Nueva Contraseña SSH</span>
							</label>
							<input
								id="sshPassword"
								type="password"
								class="input input-bordered"
								bind:value={sshPassword}
								placeholder="Dejar vacío para no cambiar"
								disabled={isSubmitting}
							/>
						</div>
					{/if}

					<div class="form-control">
						<label for="squidPort" class="label">
							<span class="label-text">Puerto Squid</span>
						</label>
						<input
							id="squidPort"
							type="number"
							class="input input-bordered"
							bind:value={squidPort}
							disabled={isSubmitting}
						/>
					</div>

					<div class="form-control md:col-span-2">
						<label for="description" class="label">
							<span class="label-text">Descripción</span>
						</label>
						<textarea
							id="description"
							class="textarea textarea-bordered"
							bind:value={description}
							placeholder="Descripción opcional del servidor"
							disabled={isSubmitting}
						></textarea>
					</div>

					<div class="form-control md:col-span-2">
						<label for="allowedIpsPath" class="label">
							<span class="label-text">Ruta archivo IPs permitidas</span>
						</label>
						<input
							id="allowedIpsPath"
							type="text"
							class="input input-bordered font-mono text-sm"
							bind:value={allowedIpsPath}
							disabled={isSubmitting}
						/>
					</div>

					<div class="form-control md:col-span-2">
						<label for="domainsPath" class="label">
							<span class="label-text">Ruta archivo dominios permitidos</span>
						</label>
						<input
							id="domainsPath"
							type="text"
							class="input input-bordered font-mono text-sm"
							bind:value={domainsPath}
							disabled={isSubmitting}
						/>
					</div>

					<div class="form-control md:col-span-2">
						<label for="passwdPath" class="label">
							<span class="label-text">Ruta archivo passwords</span>
						</label>
						<input
							id="passwdPath"
							type="text"
							class="input input-bordered font-mono text-sm"
							bind:value={passwdPath}
							disabled={isSubmitting}
						/>
					</div>

					<div class="form-control md:col-span-2">
						<label for="squidBinPath" class="label">
							<span class="label-text">Ruta binario Squid</span>
						</label>
						<input
							id="squidBinPath"
							type="text"
							class="input input-bordered font-mono text-sm"
							bind:value={squidBinPath}
							disabled={isSubmitting}
						/>
					</div>
				</div>
			</div>

			<div class="modal-action">
				<button class="btn btn-ghost" onclick={handleClose} disabled={isSubmitting}>
					Cancelar
				</button>
				<button
					class="btn btn-primary"
					onclick={handleSubmit}
					disabled={isSubmitting || !name || (!isEditing && (!host || !sshPassword))}
				>
					{#if isSubmitting}
						<span class="loading loading-spinner"></span>
					{/if}
					{isEditing ? 'Guardar Cambios' : 'Crear Servidor'}
				</button>
			</div>
		</div>
		<div class="modal-backdrop" onclick={handleClose}></div>
	</div>
{/if}
