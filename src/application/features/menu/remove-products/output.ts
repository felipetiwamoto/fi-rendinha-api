import type { Menu } from '../../../../domain/menu/menu.domain.js'

/** Mesmo formato de Menu no front. */
export class MenuRemoveProductsOutput {
	readonly id: string
	readonly name: string
	readonly description: string
	readonly active: boolean
	readonly productIds: string[]

	constructor(menu: Menu) {
		this.id = menu.id
		this.name = menu.name
		this.description = menu.description
		this.active = menu.active
		this.productIds = menu.productIDs
	}
}
