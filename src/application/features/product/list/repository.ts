import { Product, type ProductProps } from '../../../../domain/product/product.domain.js'
import { toInList, type DatabasePort } from '../../../ports/database.port.js'

type ProductRow = Omit<ProductProps, 'categoryIDs' | 'tagIDs'>

type CategoryLinkRow = {
	productID: string
	categoryID: string
}

type TagLinkRow = {
	productID: string
	tagID: string
}

export class ProductListRepository {
	constructor(private readonly database: DatabasePort) {}

	async findAll(storeID: string): Promise<Product[]> {
		const rows = await this.database.query<ProductRow>(
			`SELECT id, name, description, priceCents, active, createdAt, updatedAt, storeID
				FROM \`Product\` WHERE storeID = :storeID ORDER BY name`,
			{ storeID },
		)

		const list = toInList(
			'productID',
			rows.map((row) => row.id),
		)
		const [categoryLinks, tagLinks] = await Promise.all([
			this.database.query<CategoryLinkRow>(
				`SELECT productID, categoryID FROM \`ProductCategory\` WHERE productID IN (${list.sql})`,
				list.params,
			),
			this.database.query<TagLinkRow>(
				`SELECT productID, tagID FROM \`ProductTag\` WHERE productID IN (${list.sql})`,
				list.params,
			),
		])

		return rows.map((row) =>
			Product.restore({
				...row,
				categoryIDs: categoryLinks.filter((link) => link.productID === row.id).map((link) => link.categoryID),
				tagIDs: tagLinks.filter((link) => link.productID === row.id).map((link) => link.tagID),
			}),
		)
	}
}
