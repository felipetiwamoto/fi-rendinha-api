import type { Store } from '../../../../domain/store/store.domain.js'
import type { OrderStoreListInput } from './input.js'
import { OrderStoreListOutput } from './output.js'
import type { OrderStoreListRepository } from './repository.js'

/** Itens por página no painel. */
const PAGE_SIZE = 20

export class OrderStoreListUseCase {
	constructor(private readonly repository: OrderStoreListRepository) {}

	async execute(store: Store, input: OrderStoreListInput): Promise<OrderStoreListOutput> {
		const [orders, total] = await Promise.all([
			this.repository.findPageByStore(store.id, input.page, PAGE_SIZE),
			this.repository.countByStore(store.id),
		])
		return new OrderStoreListOutput(orders, input.page, PAGE_SIZE, total)
	}
}
