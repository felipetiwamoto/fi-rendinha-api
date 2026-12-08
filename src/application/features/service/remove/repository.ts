import type { DatabasePort } from '../../../ports/database.port.js'

export class ServiceRemoveRepository {
	constructor(private readonly database: DatabasePort) {}

	/** Agendamentos antigos guardam cópia do serviço. */
	delete(storeID: string, id: string): Promise<number> {
		return this.database.execute('DELETE FROM `Service` WHERE id = :id AND storeID = :storeID', { id, storeID })
	}
}
