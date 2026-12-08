import { Menu, type MenuProps } from '../../../../domain/menu/menu.domain.js'
import type { DatabasePort } from '../../../ports/database.port.js'

type MenuRow = Omit<MenuProps, 'productIDs'>

type MenuProductRow = {
	productID: string
}

export class MenuUpdateRepository {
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

	async update(menu: Menu): Promise<void> {
		await this.database.execute(
			'UPDATE `Menu` SET name = :name, description = :description WHERE id = :id',
			menu.toJSON(),
		)
	}
}
