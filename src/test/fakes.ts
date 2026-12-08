import { AuthPort, type AuthAccount } from '../application/ports/auth.port.js'
import { DatabasePort, type DatabaseParams } from '../application/ports/database.port.js'
import { GeocodingPort } from '../application/ports/geocoding.port.js'
import type { DeliveryAddress } from '../domain/delivery-address/delivery-address.domain.js'
import type { GeoPoint } from '../domain/delivery-fee/delivery-fee.domain.js'

type QueryAnswer = {
	/** Trecho do SQL que identifica a consulta. */
	match: string
	rows: unknown[]
}

export type ExecutedCommand = {
	sql: string
	params: DatabaseParams
}

/**
 * Responde cada SELECT com as linhas do primeiro trecho que casar (ou nada) e guarda os comandos de escrita.
 * A transação roda o trabalho no próprio fake, para os testes enxergarem tudo que foi gravado.
 */
export class FakeDatabase extends DatabasePort {
	readonly answers: QueryAnswer[] = []
	readonly executed: ExecutedCommand[] = []
	readonly queried: string[] = []
	transactions = 0

	answer(match: string, rows: unknown[]): this {
		this.answers.push({ match, rows })
		return this
	}

	async query<T>(sql: string): Promise<T[]> {
		this.queried.push(sql)
		return (this.answers.find((answer) => sql.includes(answer.match))?.rows ?? []) as T[]
	}

	async execute(sql: string, params: DatabaseParams = {}): Promise<number> {
		this.executed.push({ sql, params })
		return 1
	}

	async transaction<T>(work: (database: DatabasePort) => Promise<T>): Promise<T> {
		this.transactions += 1
		return work(this)
	}

	/** Comandos de escrita que contêm o trecho. */
	commands(match: string): ExecutedCommand[] {
		return this.executed.filter((command) => command.sql.includes(match))
	}
}

/** accessToken → conta; qualquer outro token é inválido. */
export class FakeAuth extends AuthPort {
	readonly accounts = new Map<string, AuthAccount>()

	async findAccount(accessToken: string): Promise<AuthAccount | null> {
		return this.accounts.get(accessToken) ?? null
	}
}

/** Sempre devolve o mesmo ponto (ou null, para "endereço não encontrado"). */
export class FakeGeocoding extends GeocodingPort {
	readonly located: DeliveryAddress[] = []

	constructor(public point: GeoPoint | null) {
		super()
	}

	async locate(address: DeliveryAddress): Promise<GeoPoint | null> {
		this.located.push(address)
		return this.point
	}
}
