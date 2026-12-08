import type { Store } from '../../../../domain/store/store.domain.js'
import type { DatabasePort } from '../../../ports/database.port.js'

export class StoreUpdateMenuPageRepository {
	constructor(private readonly database: DatabasePort) {}

	async update(store: Store): Promise<void> {
		const props = store.toJSON()
		await this.database.execute(
			`UPDATE \`Store\`
				SET menuPageTitle = :menuPageTitle, menuPageDescription = :menuPageDescription, updatedAt = :updatedAt
				WHERE id = :id`,
			props,
		)
	}
}
