import type { Store } from '../../../../domain/store/store.domain.js'
import { MenuListOutput } from './output.js'
import type { MenuListRepository } from './repository.js'

export class MenuListUseCase {
	constructor(private readonly repository: MenuListRepository) {}

	async execute(store: Store): Promise<MenuListOutput[]> {
		const menus = await this.repository.findAll(store.id)
		return menus.map((menu) => new MenuListOutput(menu))
	}
}
