import type { Product } from '../../../../domain/product/product.domain.js'
import { toInList, type DatabasePort } from '../../../ports/database.port.js'

type CountRow = {
	total: number | bigint
}

export class ProductCreateRepository {
	constructor(private readonly database: DatabasePort) {}

	/** Quantos dos ids existem na loja: diferente do total pedido quer dizer id estranho. */
	async countOwned(table: 'Category' | 'Tag', storeID: string, ids: readonly string[]): Promise<number> {
		const list = toInList('id', ids)
		const [row] = await this.database.query<CountRow>(
			`SELECT COUNT(*) AS total FROM \`${table}\` WHERE storeID = :storeID AND id IN (${list.sql})`,
			{ storeID, ...list.params },
		)
		return Number(row?.total ?? 0)
	}

	/** O produto e seus vínculos numa transação só. */
	insert(product: Product): Promise<void> {
		const props = product.toJSON()
		return this.database.transaction(async (database) => {
			await database.execute(
				`INSERT INTO \`Product\` (id, name, description, priceCents, active, createdAt, updatedAt, storeID)
					VALUES (:id, :name, :description, :priceCents, :active, :createdAt, :updatedAt, :storeID)`,
				props,
			)

			const categories = toInList('categoryID', props.categoryIDs)
			if (props.categoryIDs.length > 0)
				await database.execute(
					`INSERT INTO \`ProductCategory\` (productID, categoryID)
						SELECT :id, c.id FROM \`Category\` c WHERE c.id IN (${categories.sql})`,
					{ id: props.id, ...categories.params },
				)

			const tags = toInList('tagID', props.tagIDs)
			if (props.tagIDs.length > 0)
				await database.execute(
					`INSERT INTO \`ProductTag\` (productID, tagID)
						SELECT :id, t.id FROM \`Tag\` t WHERE t.id IN (${tags.sql})`,
					{ id: props.id, ...tags.params },
				)
		})
	}
}
