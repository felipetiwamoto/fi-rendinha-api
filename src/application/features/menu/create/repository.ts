import type { Menu } from '../../../../domain/menu/menu.domain.js'
import type { DatabasePort } from '../../../ports/database.port.js'

export class MenuCreateRepository {
	constructor(private readonly database: DatabasePort) {}

	async insert(menu: Menu): Promise<void> {
		await this.database.execute(
			`INSERT INTO \`Menu\` (id, name, description, active, storeID)
				VALUES (:id, :name, :description, :active, :storeID)`,
			menu.toJSON(),
		)
	}
}
