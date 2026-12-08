import type { Store } from '../../../../domain/store/store.domain.js'
import { NotFoundError } from '../../../errors.js'
import type { TagRemoveInput } from './input.js'
import type { TagRemoveRepository } from './repository.js'

export class TagRemoveUseCase {
	constructor(private readonly repository: TagRemoveRepository) {}

	async execute(store: Store, input: TagRemoveInput): Promise<void> {
		const removed = await this.repository.delete(store.id, input.id)
		if (removed === 0) throw new NotFoundError('Tag não encontrada.')
	}
}
