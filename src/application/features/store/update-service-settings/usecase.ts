import type { Store } from '../../../../domain/store/store.domain.js'
import { StoreUpdateServiceSettingsOutput } from './output.js'
import type { StoreUpdateServiceSettingsInput } from './input.js'
import type { StoreUpdateServiceSettingsRepository } from './repository.js'

export class StoreUpdateServiceSettingsUseCase {
	constructor(private readonly repository: StoreUpdateServiceSettingsRepository) {}

	async execute(store: Store, input: StoreUpdateServiceSettingsInput): Promise<StoreUpdateServiceSettingsOutput> {
		store.updateServiceSettings(input)
		await this.repository.update(store)
		return new StoreUpdateServiceSettingsOutput(store)
	}
}
