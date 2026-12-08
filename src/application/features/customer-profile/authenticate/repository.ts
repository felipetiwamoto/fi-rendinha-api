import {
	CustomerProfile,
	type CustomerProfileProps,
} from '../../../../domain/customer-profile/customer-profile.domain.js'
import type { DatabasePort } from '../../../ports/database.port.js'

export class CustomerProfileAuthenticateRepository {
	constructor(private readonly database: DatabasePort) {}

	async findByAuthUserID(authUserID: string): Promise<CustomerProfile | null> {
		const [row] = await this.database.query<CustomerProfileProps>(
			'SELECT * FROM `CustomerProfile` WHERE authUserID = :authUserID LIMIT 1',
			{ authUserID },
		)
		return row ? CustomerProfile.restore(row) : null
	}

	/** IGNORE: duas primeiras requisições em paralelo não derrubam uma à outra. */
	async createIgnoringDuplicate(profile: CustomerProfile): Promise<void> {
		await this.database.execute(
			`INSERT IGNORE INTO \`CustomerProfile\`
					(authUserID, name, phone, createdAt, updatedAt)
				VALUES
					(:authUserID, :name, :phone, :createdAt, :updatedAt)`,
			profile.toJSON(),
		)
	}
}
