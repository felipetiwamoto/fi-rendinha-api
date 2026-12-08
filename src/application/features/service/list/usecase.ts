import type { Store } from '../../../../domain/store/store.domain.js'
import { ServiceListOutput } from './output.js'
import type { ServiceListRepository } from './repository.js'

export class ServiceListUseCase {
	constructor(private readonly repository: ServiceListRepository) {}

	async execute(store: Store): Promise<ServiceListOutput[]> {
		const services = await this.repository.findAll(store.id)
		return services.map((service) => new ServiceListOutput(service))
	}
}
