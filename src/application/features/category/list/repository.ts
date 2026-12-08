import { Category, type CategoryProps } from '../../../../domain/category/category.domain.js'
import type { DatabasePort } from '../../../ports/database.port.js'

export class CategoryListRepository {
	constructor(private readonly database: DatabasePort) {}

	async findAll(storeID: string): Promise<Category[]> {
		const rows = await this.database.query<CategoryProps>(
			'SELECT id, name, storeID FROM `Category` WHERE storeID = :storeID ORDER BY name',
			{ storeID },
		)
		return rows.map((row) => Category.restore(row))
	}
}
