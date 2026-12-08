import type { Store } from '../../../../domain/store/store.domain.js'
import { NotFoundError, ValidationError } from '../../../errors.js'
import type { ProductUpdateInput } from './input.js'
import { ProductUpdateOutput } from './output.js'
import type { ProductUpdateRepository } from './repository.js'

export class ProductUpdateUseCase {
	constructor(private readonly repository: ProductUpdateRepository) {}

	async execute(store: Store, input: ProductUpdateInput): Promise<ProductUpdateOutput> {
		const product = await this.repository.findByID(store.id, input.id)
		if (!product) throw new NotFoundError('Produto não encontrado.')

		const [categories, tags] = await Promise.all([
			this.repository.countOwned('Category', store.id, input.categoryIDs),
			this.repository.countOwned('Tag', store.id, input.tagIDs),
		])
		// categorias e tags precisam ser da própria loja (e ainda existir)
		if (categories !== input.categoryIDs.length)
			throw new ValidationError('Uma das categorias escolhidas não existe mais. Recarregue a página.')
		if (tags !== input.tagIDs.length)
			throw new ValidationError('Uma das tags escolhidas não existe mais. Recarregue a página.')

		product.update(input)
		await this.repository.update(product)
		return new ProductUpdateOutput(product)
	}
}
