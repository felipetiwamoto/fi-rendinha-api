import { Product, type ProductProps } from '../../../../domain/product/product.domain.js'
import { toInList, type DatabasePort } from '../../../ports/database.port.js'

type ProductRow = Omit<ProductProps, 'categoryIDs' | 'tagIDs'>

type CategoryLinkRow = {
	categoryID: string
}

type TagLinkRow = {
	tagID: string
}

type CountRow = {
	total: number | bigint
}

export class ProductUpdateRepository {
	constructor(private readonly database: DatabasePort) {}

	async findByID(storeID: string, id: string): Promise<Product | null> {
		const [row] = await this.database.query<ProductRow>(
			`SELECT id, name, description, priceCents, active, createdAt, updatedAt, storeID
				FROM \`Product\` WHERE id = :id AND storeID = :storeID`,
			{ id, storeID },
		)
		if (!row) return null

		const [categoryLinks, tagLinks] = await Promise.all([
			this.database.query<CategoryLinkRow>('SELECT categoryID FROM `ProductCategory` WHERE productID = :id', {
				id,
			}),
			this.database.query<TagLinkRow>('SELECT tagID FROM `ProductTag` WHERE productID = :id', { id }),
		])
		return Product.restore({
			...row,
			categoryIDs: categoryLinks.map((link) => link.categoryID),
			tagIDs: tagLinks.map((link) => link.tagID),
		})
	}

	/** Quantos dos ids existem na loja: diferente do total pedido quer dizer id estranho. */
	async countOwned(table: 'Category' | 'Tag', storeID: string, ids: readonly string[]): Promise<number> {
		const list = toInList('id', ids)
		const [row] = await this.database.query<CountRow>(
			`SELECT COUNT(*) AS total FROM \`${table}\` WHERE storeID = :storeID AND id IN (${list.sql})`,
			{ storeID, ...list.params },
		)
		return Number(row?.total ?? 0)
	}

	/** O produto e seus vínculos numa transação só: os vínculos antigos saem e os novos entram. */
	update(product: Product): Promise<void> {
		const props = product.toJSON()
		return this.database.transaction(async (database) => {
			await database.execute(
				`UPDATE \`Product\`
					SET name = :name, description = :description, priceCents = :priceCents, active = :active,
						updatedAt = :updatedAt
					WHERE id = :id`,
				props,
			)
			await database.execute('DELETE FROM `ProductCategory` WHERE productID = :id', { id: props.id })
			await database.execute('DELETE FROM `ProductTag` WHERE productID = :id', { id: props.id })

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
