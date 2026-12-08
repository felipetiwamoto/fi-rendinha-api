import { Store, type StoreProps } from '../../../../domain/store/store.domain.js'
import type { DatabasePort } from '../../../ports/database.port.js'

export class PublicStoreQuoteDeliveryRepository {
	constructor(private readonly database: DatabasePort) {}

	async findStoreBySlug(slug: string): Promise<Store | null> {
		const [row] = await this.database.query<StoreProps>('SELECT * FROM `Store` WHERE code = :code LIMIT 1', {
			code: Store.codeFromPublicSlug(slug),
		})
		return row ? Store.restore(row) : null
	}
}
