export type DatabaseParams = Record<string, unknown>

export abstract class DatabasePort {
	/** SELECT: devolve as linhas. Parâmetros por nome: `WHERE id = :id` + `{ id }`. */
	abstract query<T>(sql: string, params?: DatabaseParams): Promise<T[]>
	/** INSERT / UPDATE / DELETE: devolve quantas linhas mudaram. */
	abstract execute(sql: string, params?: DatabaseParams): Promise<number>
	/**
	 * Tudo o que `work` fizer com o `database` recebido entra numa transação só: ou grava tudo, ou nada.
	 * Dentro de uma transação, chamar transaction de novo reaproveita a mesma.
	 */
	abstract transaction<T>(work: (database: DatabasePort) => Promise<T>): Promise<T>
}

export type InList = {
	/** Trecho pronto para `IN (...)`: `:ids0, :ids1`. Lista vazia vira `NULL`, que não casa com nada. */
	sql: string
	params: DatabaseParams
}

/** Parâmetros nomeados para uma lista: `WHERE id IN (${list.sql})` + `{ ...list.params }`. */
export const toInList = (name: string, values: readonly unknown[]): InList => {
	if (values.length === 0) return { sql: 'NULL', params: {} }

	const params: DatabaseParams = {}
	values.forEach((value, index) => (params[`${name}${index}`] = value))
	return {
		sql: Object.keys(params)
			.map((key) => `:${key}`)
			.join(', '),
		params,
	}
}
