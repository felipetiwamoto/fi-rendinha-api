import type { Store } from '../../../../domain/store/store.domain.js'
import { StoreUpdateMenuPageOutput } from './output.js'
import type { StoreUpdateMenuPageInput } from './input.js'
import type { StoreUpdateMenuPageRepository } from './repository.js'

export class StoreUpdateMenuPageUseCase {
	constructor(private readonly repository: StoreUpdateMenuPageRepository) {}

	async execute(store: Store, input: StoreUpdateMenuPageInput): Promise<StoreUpdateMenuPageOutput> {
		store.updateMenuPage(input)
		await this.repository.update(store)
		return new StoreUpdateMenuPageOutput(store)
	}
}
