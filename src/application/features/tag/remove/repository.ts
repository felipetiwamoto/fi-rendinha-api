import type { DatabasePort } from '../../../ports/database.port.js'

export class TagRemoveRepository {
	constructor(private readonly database: DatabasePort) {}

	/** O vínculo com os produtos sai junto (ON DELETE CASCADE); os produtos ficam. */
	delete(storeID: string, id: string): Promise<number> {
		return this.database.execute('DELETE FROM `Tag` WHERE id = :id AND storeID = :storeID', { id, storeID })
	}
}
