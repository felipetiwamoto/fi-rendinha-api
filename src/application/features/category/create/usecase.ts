import { Category } from '../../../../domain/category/category.domain.js'
import type { Store } from '../../../../domain/store/store.domain.js'
import { ConflictError } from '../../../errors.js'
import { CategoryCreateOutput } from './output.js'
import type { CategoryCreateInput } from './input.js'
import type { CategoryCreateRepository } from './repository.js'

export class CategoryCreateUseCase {
	constructor(private readonly repository: CategoryCreateRepository) {}

	async execute(store: Store, input: CategoryCreateInput): Promise<CategoryCreateOutput> {
		if (await this.repository.isNameTaken(store.id, input.name))
			throw new ConflictError('Já existe uma categoria com esse nome.')

		const category = Category.create(store.id, input.name)
		await this.repository.insert(category)
		return new CategoryCreateOutput(category)
	}
}
