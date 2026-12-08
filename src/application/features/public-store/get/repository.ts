import { Category, type CategoryProps } from '../../../../domain/category/category.domain.js'
import { Product, type ProductProps } from '../../../../domain/product/product.domain.js'
import { Store, type StoreProps } from '../../../../domain/store/store.domain.js'
import { Tag, type TagProps } from '../../../../domain/tag/tag.domain.js'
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

type MenuNameRow = {
	name: string
}

export class PublicStoreGetRepository {
	constructor(private readonly database: DatabasePort) {}

	async findStoreBySlug(slug: string): Promise<Store | null> {
		const [row] = await this.database.query<StoreProps>('SELECT * FROM `Store` WHERE code = :code LIMIT 1', {
			code: Store.codeFromPublicSlug(slug),
		})
		return row ? Store.restore(row) : null
	}

	/** Produtos ativos do cardápio ativo, com categorias e tags. */
	async findSellable(storeID: string): Promise<Product[]> {
		const rows = await this.database.query<ProductRow>(
			`SELECT p.id, p.name, p.description, p.priceCents, p.active, p.createdAt, p.updatedAt, p.storeID
				FROM \`Product\` p
				JOIN \`MenuProduct\` mp ON mp.productID = p.id
				JOIN \`Menu\` m ON m.id = mp.menuID AND m.active = TRUE
				WHERE p.storeID = :storeID AND p.active = TRUE
				ORDER BY p.name`,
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

	async findCategories(storeID: string): Promise<Category[]> {
		const rows = await this.database.query<CategoryProps>(
			'SELECT id, name, storeID FROM `Category` WHERE storeID = :storeID ORDER BY name',
			{ storeID },
		)
		return rows.map((row) => Category.restore(row))
	}

	async findTags(storeID: string): Promise<Tag[]> {
		const rows = await this.database.query<TagProps>(
			'SELECT id, name, storeID FROM `Tag` WHERE storeID = :storeID ORDER BY name',
			{ storeID },
		)
		return rows.map((row) => Tag.restore(row))
	}

	async findActiveMenuName(storeID: string): Promise<string | null> {
		const [row] = await this.database.query<MenuNameRow>(
			'SELECT name FROM `Menu` WHERE storeID = :storeID AND active = TRUE LIMIT 1',
			{ storeID },
		)
		return row?.name ?? null
	}
}
