<script lang="ts">
	import type { UserSession } from '$lib/types/session';
	import type { ServerDto } from '$lib/types/api';
	import ServerSelector from '$lib/components/server-selector/ServerSelector.svelte';

	interface Props {
		session: UserSession;
		selectedServer: ServerDto | null;
		servers: ServerDto[];
	}

	let { session, selectedServer, servers }: Props = $props();

	let menuOpen = $state(false);

	function toggleMenu() {
		menuOpen = !menuOpen;
	}
</script>

<header class="navbar bg-base-100 border-b border-base-300">
	<div class="flex-1">
		<a href="/resumen" class="btn btn-ghost text-xl">
			<strong>Proxy</strong>Helper
		</a>
		<ServerSelector servers={servers} />
	</div>

	<div class="flex-none gap-2">
		<div class="dropdown dropdown-end {menuOpen ? 'dropdown-open' : ''}">
			<button
				class="btn btn-ghost btn-circle avatar placeholder"
				aria-label="Menú de usuario"
				onclick={toggleMenu}
			>
				<div class="bg-baltic-blue-700 text-white rounded-full w-10">
					<span class="text-xs">{session.username.slice(0, 2).toUpperCase()}</span>
				</div>
			</button>
			<ul
				class="menu menu-sm dropdown-content bg-base-100 rounded-box z-[1] mt-3 w-52 p-2 shadow border border-base-300"
			>
				<li class="menu-title">
					<span>{session.username}</span>
					<span class="badge badge-sm {session.authType === 'emergency' ? 'badge-error' : 'badge-success'}">
						{session.authType === 'emergency' ? 'Emergencia' : 'Authentik'}
					</span>
				</li>
				<li>
					<ul>
						<li><a href="/logout">Cerrar sesión</a></li>
					</ul>
				</li>
			</ul>
		</div>
	</div>
</header>
