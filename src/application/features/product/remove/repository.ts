import type { DatabasePort } from '../../../ports/database.port.js'

export class ProductRemoveRepository {
	constructor(private readonly database: DatabasePort) {}

	/** Sai dos cardápios junto (ON DELETE CASCADE); pedidos antigos guardam cópia do produto. */
	delete(storeID: string, id: string): Promise<number> {
		return this.database.execute('DELETE FROM `Product` WHERE id = :id AND storeID = :storeID', { id, storeID })
	}
}
