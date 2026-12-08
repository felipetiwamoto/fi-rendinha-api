import { Category, type CategoryProps } from '../../../../domain/category/category.domain.js'
import type { DatabasePort } from '../../../ports/database.port.js'

type CountRow = {
	total: number | bigint
}

export class CategoryUpdateRepository {
	constructor(private readonly database: DatabasePort) {}

	async findByID(storeID: string, id: string): Promise<Category | null> {
		const [row] = await this.database.query<CategoryProps>(
			'SELECT id, name, storeID FROM `Category` WHERE id = :id AND storeID = :storeID',
			{ id, storeID },
		)
		return row ? Category.restore(row) : null
	}

	/** Nome repetido em outra categoria da mesma loja (o MySQL já compara sem diferenciar maiúsculas). */
	async isNameTaken(storeID: string, name: string, exceptID: string): Promise<boolean> {
		const [row] = await this.database.query<CountRow>(
			'SELECT COUNT(*) AS total FROM `Category` WHERE storeID = :storeID AND name = :name AND id <> :exceptID',
			{ storeID, name, exceptID },
		)
		return Number(row?.total ?? 0) > 0
	}

	async update(category: Category): Promise<void> {
		await this.database.execute('UPDATE `Category` SET name = :name WHERE id = :id', category.toJSON())
	}
}
