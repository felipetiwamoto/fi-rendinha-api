import type { CustomerProfile } from '../../../../domain/customer-profile/customer-profile.domain.js'
import type { DatabasePort } from '../../../ports/database.port.js'

export class CustomerProfileUpdateRepository {
	constructor(private readonly database: DatabasePort) {}

	async update(profile: CustomerProfile): Promise<void> {
		await this.database.execute(
			`UPDATE \`CustomerProfile\`
				SET name = :name, phone = :phone, addressPostalCode = :addressPostalCode, addressStreet = :addressStreet,
					addressNumber = :addressNumber, addressComplement = :addressComplement,
					addressDistrict = :addressDistrict, addressCity = :addressCity, addressState = :addressState,
					updatedAt = :updatedAt
				WHERE authUserID = :authUserID`,
			profile.toJSON(),
		)
	}
}
