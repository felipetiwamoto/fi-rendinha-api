import type { Store } from '../../../../domain/store/store.domain.js'
import { ConflictError, NotFoundError } from '../../../errors.js'
import { CategoryUpdateOutput } from './output.js'
import type { CategoryUpdateInput } from './input.js'
import type { CategoryUpdateRepository } from './repository.js'

export class CategoryUpdateUseCase {
	constructor(private readonly repository: CategoryUpdateRepository) {}

	async execute(store: Store, input: CategoryUpdateInput): Promise<CategoryUpdateOutput> {
		const category = await this.repository.findByID(store.id, input.id)
		if (!category) throw new NotFoundError('Categoria não encontrada.')
		if (await this.repository.isNameTaken(store.id, input.name, category.id))
			throw new ConflictError('Já existe uma categoria com esse nome.')

		category.rename(input.name)
		await this.repository.update(category)
		return new CategoryUpdateOutput(category)
	}
}
