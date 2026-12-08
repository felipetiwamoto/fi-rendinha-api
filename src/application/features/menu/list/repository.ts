import { Menu, type MenuProps } from '../../../../domain/menu/menu.domain.js'
import { toInList, type DatabasePort } from '../../../ports/database.port.js'

type MenuRow = Omit<MenuProps, 'productIDs'>

type MenuProductRow = {
	menuID: string
	productID: string
}

export class MenuListRepository {
	constructor(private readonly database: DatabasePort) {}

	async findAll(storeID: string): Promise<Menu[]> {
		const rows = await this.database.query<MenuRow>(
			'SELECT id, name, description, active, storeID FROM `Menu` WHERE storeID = :storeID ORDER BY name',
			{ storeID },
		)

		const list = toInList(
			'menuID',
			rows.map((row) => row.id),
		)
		const links = await this.database.query<MenuProductRow>(
			`SELECT mp.menuID, mp.productID
				FROM \`MenuProduct\` mp
				JOIN \`Product\` p ON p.id = mp.productID
				WHERE mp.menuID IN (${list.sql})
				ORDER BY p.name`,
			list.params,
		)

		return rows.map((row) =>
			Menu.restore({
				...row,
				productIDs: links.filter((link) => link.menuID === row.id).map((link) => link.productID),
			}),
		)
	}
}
