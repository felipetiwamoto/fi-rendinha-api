import { Service, type ServiceProps } from '../../../../domain/service/service.domain.js'
import type { DatabasePort } from '../../../ports/database.port.js'

export class ServiceUpdateRepository {
	constructor(private readonly database: DatabasePort) {}

	async findByID(storeID: string, id: string): Promise<Service | null> {
		const [row] = await this.database.query<ServiceProps>(
			`SELECT id, name, description, priceCents, durationMinutes, active, storeID
				FROM \`Service\` WHERE id = :id AND storeID = :storeID`,
			{ id, storeID },
		)
		return row ? Service.restore(row) : null
	}

	async update(service: Service): Promise<void> {
		await this.database.execute(
			`UPDATE \`Service\`
				SET name = :name, description = :description, priceCents = :priceCents,
					durationMinutes = :durationMinutes, active = :active
				WHERE id = :id`,
			service.toJSON(),
		)
	}
}
