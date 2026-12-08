import type { Store } from '../../../../domain/store/store.domain.js'
import type { DatabasePort } from '../../../ports/database.port.js'

export class StoreUpdateServiceSettingsRepository {
	constructor(private readonly database: DatabasePort) {}

	async update(store: Store): Promise<void> {
		const props = store.toJSON()
		await this.database.execute(
			`UPDATE \`Store\`
				SET servicesEnabled = :servicesEnabled, serviceSchedule = :serviceSchedule,
					serviceCapacity = :serviceCapacity, serviceSlotMinutes = :serviceSlotMinutes, updatedAt = :updatedAt
				WHERE id = :id`,
			{ ...props, serviceSchedule: JSON.stringify(props.serviceSchedule) },
		)
	}
}
