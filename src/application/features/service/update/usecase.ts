import type { Store } from '../../../../domain/store/store.domain.js'
import { NotFoundError } from '../../../errors.js'
import { ServiceUpdateOutput } from './output.js'
import type { ServiceUpdateInput } from './input.js'
import type { ServiceUpdateRepository } from './repository.js'

export class ServiceUpdateUseCase {
	constructor(private readonly repository: ServiceUpdateRepository) {}

	async execute(store: Store, input: ServiceUpdateInput): Promise<ServiceUpdateOutput> {
		const service = await this.repository.findByID(store.id, input.id)
		if (!service) throw new NotFoundError('Serviço não encontrado.')

		service.update(input)
		await this.repository.update(service)
		return new ServiceUpdateOutput(service)
	}
}
