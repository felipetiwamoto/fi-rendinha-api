import { Service } from '../../../../domain/service/service.domain.js'
import type { Store } from '../../../../domain/store/store.domain.js'
import { ServiceCreateOutput } from './output.js'
import type { ServiceCreateInput } from './input.js'
import type { ServiceCreateRepository } from './repository.js'

export class ServiceCreateUseCase {
	constructor(private readonly repository: ServiceCreateRepository) {}

	async execute(store: Store, input: ServiceCreateInput): Promise<ServiceCreateOutput> {
		const service = Service.create(store.id, input)
		await this.repository.insert(service)
		return new ServiceCreateOutput(service)
	}
}
