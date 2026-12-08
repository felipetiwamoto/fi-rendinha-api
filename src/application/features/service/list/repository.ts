import { Service, type ServiceProps } from '../../../../domain/service/service.domain.js'
import type { DatabasePort } from '../../../ports/database.port.js'

export class ServiceListRepository {
	constructor(private readonly database: DatabasePort) {}

	async findAll(storeID: string): Promise<Service[]> {
		const rows = await this.database.query<ServiceProps>(
			`SELECT id, name, description, priceCents, durationMinutes, active, storeID
				FROM \`Service\` WHERE storeID = :storeID ORDER BY name`,
			{ storeID },
		)
		return rows.map((row) => Service.restore(row))
	}
}
