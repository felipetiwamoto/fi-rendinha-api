import type { Store } from '../../../../domain/store/store.domain.js'
import { StoreUpdateOpeningHoursOutput } from './output.js'
import type { StoreUpdateOpeningHoursInput } from './input.js'
import type { StoreUpdateOpeningHoursRepository } from './repository.js'

export class StoreUpdateOpeningHoursUseCase {
	constructor(private readonly repository: StoreUpdateOpeningHoursRepository) {}

	async execute(store: Store, input: StoreUpdateOpeningHoursInput): Promise<StoreUpdateOpeningHoursOutput> {
		store.updateOpeningHours(input.mode, input.schedule)
		await this.repository.update(store)
		return new StoreUpdateOpeningHoursOutput(store)
	}
}
