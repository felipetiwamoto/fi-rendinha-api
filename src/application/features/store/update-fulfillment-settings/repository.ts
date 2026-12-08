import type { Store } from '../../../../domain/store/store.domain.js'
import type { DatabasePort } from '../../../ports/database.port.js'

export class StoreUpdateFulfillmentSettingsRepository {
	constructor(private readonly database: DatabasePort) {}

	async update(store: Store): Promise<void> {
		await this.database.execute(
			`UPDATE \`Store\`
				SET dineInEnabled = :dineInEnabled, pickupEnabled = :pickupEnabled, deliveryEnabled = :deliveryEnabled,
					deliveryBaseFeeCents = :deliveryBaseFeeCents, deliveryPerKmCents = :deliveryPerKmCents,
					deliveryMaxDistanceKm = :deliveryMaxDistanceKm, updatedAt = :updatedAt
				WHERE id = :id`,
			store.toJSON(),
		)
	}
}
