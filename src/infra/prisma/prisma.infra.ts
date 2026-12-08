import { PrismaMariaDb } from '@prisma/adapter-mariadb'
import { DatabasePort, type DatabaseParams } from '../../application/ports/database.port.js'
import { PrismaClient, type Prisma } from '../../generated/prisma/client.js'

/** O que `PrismaClient` e o cliente de transação têm em comum: SQL cru. */
type RawClient = Pick<Prisma.TransactionClient, '$queryRawUnsafe' | '$executeRawUnsafe'>

/** Tempo máximo de uma transação: o checkout geocodifica antes, então aqui só sobra SQL. */
const TRANSACTION_TIMEOUT_MS = 10_000

/** O Prisma só aceita `?` posicional: troca cada `:nome` por `?` na ordem em que aparece. */
// shortcut: não ignora `:nome` dentro de strings no SQL, use sempre parâmetro em vez de literal
const toPositional = (sql: string, params: DatabaseParams = {}): [string, unknown[]] => {
	const values: unknown[] = []
	const positional = sql.replace(/:(\w+)/g, (_, name: string) => {
		if (!(name in params)) throw new Error(`Missing SQL param: ${name}`)
		values.push(params[name])
		return '?'
	})
	return [positional, values]
}

const runQuery = <T>(client: RawClient, sql: string, params?: DatabaseParams): Promise<T[]> => {
	const [positional, values] = toPositional(sql, params)
	return client.$queryRawUnsafe<T[]>(positional, ...values)
}

const runExecute = (client: RawClient, sql: string, params?: DatabaseParams): Promise<number> => {
	const [positional, values] = toPositional(sql, params)
	return client.$executeRawUnsafe(positional, ...values)
}

/** A mesma porta, presa a uma transação aberta. */
class PrismaTransactionInfra extends DatabasePort {
	constructor(private readonly client: Prisma.TransactionClient) {
		super()
	}

	query<T>(sql: string, params?: DatabaseParams): Promise<T[]> {
		return runQuery<T>(this.client, sql, params)
	}

	execute(sql: string, params?: DatabaseParams): Promise<number> {
		return runExecute(this.client, sql, params)
	}

	/** Já está numa transação: reaproveita. */
	transaction<T>(work: (database: DatabasePort) => Promise<T>): Promise<T> {
		return work(this)
	}
}

export class PrismaInfra extends DatabasePort {
	static readonly toPositional = toPositional
	private readonly client: PrismaClient

	constructor(databaseUrl: string) {
		super()
		this.client = new PrismaClient({ adapter: new PrismaMariaDb(databaseUrl) })
	}

	query<T>(sql: string, params?: DatabaseParams): Promise<T[]> {
		return runQuery<T>(this.client, sql, params)
	}

	execute(sql: string, params?: DatabaseParams): Promise<number> {
		return runExecute(this.client, sql, params)
	}

	transaction<T>(work: (database: DatabasePort) => Promise<T>): Promise<T> {
		return this.client.$transaction((client) => work(new PrismaTransactionInfra(client)), {
			timeout: TRANSACTION_TIMEOUT_MS,
		})
	}

	disconnect(): Promise<void> {
		return this.client.$disconnect()
	}
}
