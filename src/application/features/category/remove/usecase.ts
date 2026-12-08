import type { Store } from '../../../../domain/store/store.domain.js'
import { NotFoundError } from '../../../errors.js'
import type { CategoryRemoveInput } from './input.js'
import type { CategoryRemoveRepository } from './repository.js'

export class CategoryRemoveUseCase {
	constructor(private readonly repository: CategoryRemoveRepository) {}

	async execute(store: Store, input: CategoryRemoveInput): Promise<void> {
		const removed = await this.repository.delete(store.id, input.id)
		if (removed === 0) throw new NotFoundError('Categoria não encontrada.')
	}
}
