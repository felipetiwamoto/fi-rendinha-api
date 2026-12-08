import { Menu, type MenuProps } from '../../../../domain/menu/menu.domain.js'
import { toInList, type DatabasePort } from '../../../ports/database.port.js'

type MenuRow = Omit<MenuProps, 'productIDs'>

type MenuProductRow = {
	productID: string
}

type CountRow = {
	total: number | bigint
}

export class MenuAddProductsRepository {
	constructor(private readonly database: DatabasePort) {}

	async findByID(storeID: string, id: string): Promise<Menu | null> {
		const [row] = await this.database.query<MenuRow>(
			'SELECT id, name, description, active, storeID FROM `Menu` WHERE id = :id AND storeID = :storeID',
			{ id, storeID },
		)
		if (!row) return null

		const links = await this.database.query<MenuProductRow>(
			`SELECT mp.productID
				FROM \`MenuProduct\` mp
				JOIN \`Product\` p ON p.id = mp.productID
				WHERE mp.menuID = :id
				ORDER BY p.name`,
			{ id },
		)
		return Menu.restore({ ...row, productIDs: links.map((link) => link.productID) })
	}

	async countOwnedProducts(storeID: string, productIDs: readonly string[]): Promise<number> {
		const list = toInList('id', productIDs)
		const [row] = await this.database.query<CountRow>(
			`SELECT COUNT(*) AS total FROM \`Product\` WHERE storeID = :storeID AND id IN (${list.sql})`,
			{ storeID, ...list.params },
		)
		return Number(row?.total ?? 0)
	}

	async link(menuID: string, productIDs: readonly string[]): Promise<void> {
		if (productIDs.length === 0) return

		const list = toInList('productID', productIDs)
		await this.database.execute(
			`INSERT IGNORE INTO \`MenuProduct\` (menuID, productID)
				SELECT :menuID, p.id FROM \`Product\` p WHERE p.id IN (${list.sql})`,
			{ menuID, ...list.params },
		)
	}
}
