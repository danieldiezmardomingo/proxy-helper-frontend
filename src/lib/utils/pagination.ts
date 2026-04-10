/**
 * Convierte parámetros de paginación UI a parámetros de API
 */
export function toApiPagination(page: number, pageSize: number) {
	return {
		limit: pageSize,
		offset: (page - 1) * pageSize
	};
}

/**
 * Calcula el total de páginas desde el total de items y tamaño de página
 */
export function fromApiPagination(total: number, pageSize: number): number {
	return Math.ceil(total / pageSize);
}
