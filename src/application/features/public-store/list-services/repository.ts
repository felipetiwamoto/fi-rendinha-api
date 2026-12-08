import { Service, type ServiceProps } from '../../../../domain/service/service.domain.js'
import { Store, type StoreProps } from '../../../../domain/store/store.domain.js'
import type { DatabasePort } from '../../../ports/database.port.js'

export class PublicStoreListServicesRepository {
	constructor(private readonly database: DatabasePort) {}

	async findStoreBySlug(slug: string): Promise<Store | null> {
		const [row] = await this.database.query<StoreProps>('SELECT * FROM `Store` WHERE code = :code LIMIT 1', {
			code: Store.codeFromPublicSlug(slug),
		})
		return row ? Store.restore(row) : null
	}

	async findActive(storeID: string): Promise<Service[]> {
		const rows = await this.database.query<ServiceProps>(
			`SELECT id, name, description, priceCents, durationMinutes, active, storeID
				FROM \`Service\` WHERE storeID = :storeID AND active = TRUE ORDER BY name`,
			{ storeID },
		)
		return rows.map((row) => Service.restore(row))
	}
}
