import { Product } from '../../../../domain/product/product.domain.js'
import type { Store } from '../../../../domain/store/store.domain.js'
import { ValidationError } from '../../../errors.js'
import type { ProductCreateInput } from './input.js'
import { ProductCreateOutput } from './output.js'
import type { ProductCreateRepository } from './repository.js'

export class ProductCreateUseCase {
	constructor(private readonly repository: ProductCreateRepository) {}

	async execute(store: Store, input: ProductCreateInput): Promise<ProductCreateOutput> {
		const [categories, tags] = await Promise.all([
			this.repository.countOwned('Category', store.id, input.categoryIDs),
			this.repository.countOwned('Tag', store.id, input.tagIDs),
		])
		// categorias e tags precisam ser da própria loja (e ainda existir)
		if (categories !== input.categoryIDs.length)
			throw new ValidationError('Uma das categorias escolhidas não existe mais. Recarregue a página.')
		if (tags !== input.tagIDs.length)
			throw new ValidationError('Uma das tags escolhidas não existe mais. Recarregue a página.')

		const product = Product.create(store.id, input)
		await this.repository.insert(product)
		return new ProductCreateOutput(product)
	}
}
