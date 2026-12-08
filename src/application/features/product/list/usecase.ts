import type { Store } from '../../../../domain/store/store.domain.js'
import { ProductListOutput } from './output.js'
import type { ProductListRepository } from './repository.js'

export class ProductListUseCase {
	constructor(private readonly repository: ProductListRepository) {}

	async execute(store: Store): Promise<ProductListOutput[]> {
		const products = await this.repository.findAll(store.id)
		return products.map((product) => new ProductListOutput(product))
	}
}
