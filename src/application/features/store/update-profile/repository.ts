import type { Store } from '../../../../domain/store/store.domain.js'
import type { DatabasePort } from '../../../ports/database.port.js'

export class StoreUpdateProfileRepository {
	constructor(private readonly database: DatabasePort) {}

	async update(store: Store): Promise<void> {
		const props = store.toJSON()
		await this.database.execute(
			`UPDATE \`Store\`
				SET slug = :slug, name = :name, phone = :phone, address = :address, timezone = :timezone,
					latitude = :latitude, longitude = :longitude, updatedAt = :updatedAt
				WHERE id = :id`,
			{ ...props, address: props.address === null ? null : JSON.stringify(props.address) },
		)
	}
}
