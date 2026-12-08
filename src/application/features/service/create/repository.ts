import type { Service } from '../../../../domain/service/service.domain.js'
import type { DatabasePort } from '../../../ports/database.port.js'

export class ServiceCreateRepository {
	constructor(private readonly database: DatabasePort) {}

	async insert(service: Service): Promise<void> {
		await this.database.execute(
			`INSERT INTO \`Service\` (id, name, description, priceCents, durationMinutes, active, storeID)
				VALUES (:id, :name, :description, :priceCents, :durationMinutes, :active, :storeID)`,
			service.toJSON(),
		)
	}
}
