import { Store, type StoreProps } from '../../../../domain/store/store.domain.js'
import type { DatabasePort } from '../../../ports/database.port.js'

/** % e _ são curingas no LIKE: o que o cliente digita vale ao pé da letra. */
const escapeLike = (text: string): string => {
	return text.replace(/[\\%_]/g, (char) => `\\${char}`)
}

export class PublicStoreSearchRepository {
	constructor(private readonly database: DatabasePort) {}

	/** Quem começa com o texto vem antes de quem só contém o texto; depois, ordem alfabética. */
	async findByName(query: string, limit: number): Promise<Store[]> {
		const escaped = escapeLike(query)
		const rows = await this.database.query<StoreProps>(
			`SELECT * FROM \`Store\`
				WHERE name LIKE :contains
				ORDER BY (name LIKE :startsWith) DESC, name
				LIMIT ${limit}`,
			{ contains: `%${escaped}%`, startsWith: `${escaped}%` },
		)
		return rows.map((row) => Store.restore(row))
	}
}
