import type { ServerDto } from '$lib/types/api';
import { writable } from 'svelte/store';

// Servidor activo seleccionado por el usuario
export const selectedServer = writable<ServerDto | null>(null);

// Clave sessionStorage para persistencia
export const SERVER_STORAGE_KEY = 'proxy-helper:selected-server-id';
