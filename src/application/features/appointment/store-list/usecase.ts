import type { Store } from '../../../../domain/store/store.domain.js'
import type { AppointmentStoreListInput } from './input.js'
import { AppointmentStoreListOutput } from './output.js'
import type { AppointmentStoreListRepository } from './repository.js'

/** Itens por página no painel. */
const PAGE_SIZE = 20

export class AppointmentStoreListUseCase {
	constructor(private readonly repository: AppointmentStoreListRepository) {}

	async execute(store: Store, input: AppointmentStoreListInput): Promise<AppointmentStoreListOutput> {
		const [appointments, total] = await Promise.all([
			this.repository.findPageByStore(store.id, input.page, PAGE_SIZE),
			this.repository.countByStore(store.id),
		])
		return new AppointmentStoreListOutput(appointments, input.page, PAGE_SIZE, total)
	}
}
