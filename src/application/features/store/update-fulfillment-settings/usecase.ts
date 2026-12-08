import type { Store } from '../../../../domain/store/store.domain.js'
import { StoreUpdateFulfillmentSettingsOutput } from './output.js'
import type { StoreUpdateFulfillmentSettingsInput } from './input.js'
import type { StoreUpdateFulfillmentSettingsRepository } from './repository.js'

export class StoreUpdateFulfillmentSettingsUseCase {
	constructor(private readonly repository: StoreUpdateFulfillmentSettingsRepository) {}

	async execute(
		store: Store,
		input: StoreUpdateFulfillmentSettingsInput,
	): Promise<StoreUpdateFulfillmentSettingsOutput> {
		store.updateFulfillmentSettings(input)
		await this.repository.update(store)
		return new StoreUpdateFulfillmentSettingsOutput(store)
	}
}
