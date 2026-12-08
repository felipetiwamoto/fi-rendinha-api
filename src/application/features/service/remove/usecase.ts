import type { Store } from '../../../../domain/store/store.domain.js'
import { NotFoundError } from '../../../errors.js'
import type { ServiceRemoveInput } from './input.js'
import type { ServiceRemoveRepository } from './repository.js'

export class ServiceRemoveUseCase {
	constructor(private readonly repository: ServiceRemoveRepository) {}

	async execute(store: Store, input: ServiceRemoveInput): Promise<void> {
		const removed = await this.repository.delete(store.id, input.id)
		if (removed === 0) throw new NotFoundError('Serviço não encontrado.')
	}
}
