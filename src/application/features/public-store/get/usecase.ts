import { NotFoundError } from '../../../errors.js'
import type { PublicStoreGetInput } from './input.js'
import { PublicStoreGetOutput } from './output.js'
import type { PublicStoreGetRepository } from './repository.js'

export class PublicStoreGetUseCase {
	constructor(private readonly repository: PublicStoreGetRepository) {}

	async execute(input: PublicStoreGetInput, now: Date = new Date()): Promise<PublicStoreGetOutput> {
		const store = await this.repository.findStoreBySlug(input.slug)
		if (!store) throw new NotFoundError('Não encontramos esta loja. Confira o endereço.')

		const [products, categories, tags, activeMenuName] = await Promise.all([
			this.repository.findSellable(store.id),
			this.repository.findCategories(store.id),
			this.repository.findTags(store.id),
			this.repository.findActiveMenuName(store.id),
		])
		return new PublicStoreGetOutput(store, { activeMenuName, products, categories, tags }, now)
	}
}
