import type { PublicStoreSearchInput } from './input.js'
import { PublicStoreSearchOutput } from './output.js'
import type { PublicStoreSearchRepository } from './repository.js'

/** Quantas sugestões o autocompletar mostra de uma vez. */
const RESULT_LIMIT = 8

export class PublicStoreSearchUseCase {
	constructor(private readonly repository: PublicStoreSearchRepository) {}

	async execute(input: PublicStoreSearchInput): Promise<PublicStoreSearchOutput[]> {
		const stores = await this.repository.findByName(input.query, RESULT_LIMIT)
		return stores.map((store) => new PublicStoreSearchOutput(store))
	}
}
