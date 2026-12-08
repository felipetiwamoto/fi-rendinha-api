import type { Store } from '../../../../domain/store/store.domain.js'
import { StoreUpdateServicesPageOutput } from './output.js'
import type { StoreUpdateServicesPageInput } from './input.js'
import type { StoreUpdateServicesPageRepository } from './repository.js'

export class StoreUpdateServicesPageUseCase {
	constructor(private readonly repository: StoreUpdateServicesPageRepository) {}

	async execute(store: Store, input: StoreUpdateServicesPageInput): Promise<StoreUpdateServicesPageOutput> {
		store.updateServicesPage(input)
		await this.repository.update(store)
		return new StoreUpdateServicesPageOutput(store)
	}
}
