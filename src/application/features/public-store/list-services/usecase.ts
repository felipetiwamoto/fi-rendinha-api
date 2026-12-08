import { NotFoundError } from '../../../errors.js'
import type { PublicStoreListServicesInput } from './input.js'
import { PublicStoreListServicesOutput } from './output.js'
import type { PublicStoreListServicesRepository } from './repository.js'

export class PublicStoreListServicesUseCase {
	constructor(private readonly repository: PublicStoreListServicesRepository) {}

	/** Loja sem hora marcada ligada não oferece nada. */
	async execute(input: PublicStoreListServicesInput): Promise<PublicStoreListServicesOutput[]> {
		const store = await this.repository.findStoreBySlug(input.slug)
		if (!store) throw new NotFoundError('Não encontramos esta loja. Confira o endereço.')
		if (!store.serviceSettings.enabled) return []

		const services = await this.repository.findActive(store.id)
		return services.map((service) => new PublicStoreListServicesOutput(service))
	}
}
