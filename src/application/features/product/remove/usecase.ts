import type { Store } from '../../../../domain/store/store.domain.js'
import { NotFoundError } from '../../../errors.js'
import type { ProductRemoveInput } from './input.js'
import type { ProductRemoveRepository } from './repository.js'

export class ProductRemoveUseCase {
	constructor(private readonly repository: ProductRemoveRepository) {}

	async execute(store: Store, input: ProductRemoveInput): Promise<void> {
		const removed = await this.repository.delete(store.id, input.id)
		if (removed === 0) throw new NotFoundError('Produto não encontrado.')
	}
}
