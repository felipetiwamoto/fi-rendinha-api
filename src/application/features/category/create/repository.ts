import type { Category } from '../../../../domain/category/category.domain.js'
import type { DatabasePort } from '../../../ports/database.port.js'

type CountRow = {
	total: number | bigint
}

export class CategoryCreateRepository {
	constructor(private readonly database: DatabasePort) {}

	/** Nome repetido na mesma loja (o MySQL já compara sem diferenciar maiúsculas). */
	async isNameTaken(storeID: string, name: string): Promise<boolean> {
		const [row] = await this.database.query<CountRow>(
			'SELECT COUNT(*) AS total FROM `Category` WHERE storeID = :storeID AND name = :name',
			{ storeID, name },
		)
		return Number(row?.total ?? 0) > 0
	}

	async insert(category: Category): Promise<void> {
		await this.database.execute(
			'INSERT INTO `Category` (id, name, storeID) VALUES (:id, :name, :storeID)',
			category.toJSON(),
		)
	}
}
