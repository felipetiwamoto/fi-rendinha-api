import type { Store } from '../../../../domain/store/store.domain.js'
import { CategoryListOutput } from './output.js'
import type { CategoryListRepository } from './repository.js'

export class CategoryListUseCase {
	constructor(private readonly repository: CategoryListRepository) {}

	async execute(store: Store): Promise<CategoryListOutput[]> {
		const categories = await this.repository.findAll(store.id)
		return categories.map((category) => new CategoryListOutput(category))
	}
}
