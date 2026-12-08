import type { DatabasePort } from '../../../ports/database.port.js'

export class CategoryRemoveRepository {
	constructor(private readonly database: DatabasePort) {}

	/** O vínculo com os produtos sai junto (ON DELETE CASCADE); os produtos ficam. */
	delete(storeID: string, id: string): Promise<number> {
		return this.database.execute('DELETE FROM `Category` WHERE id = :id AND storeID = :storeID', { id, storeID })
	}
}
