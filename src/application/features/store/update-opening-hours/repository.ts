import type { Store } from '../../../../domain/store/store.domain.js'
import type { DatabasePort } from '../../../ports/database.port.js'

export class StoreUpdateOpeningHoursRepository {
	constructor(private readonly database: DatabasePort) {}

	async update(store: Store): Promise<void> {
		const props = store.toJSON()
		await this.database.execute(
			`UPDATE \`Store\`
				SET openingMode = :openingMode, openingSchedule = :openingSchedule, updatedAt = :updatedAt
				WHERE id = :id`,
			{ ...props, openingSchedule: JSON.stringify(props.openingSchedule) },
		)
	}
}
