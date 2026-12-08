import { Menu } from '../../../../domain/menu/menu.domain.js'
import type { Store } from '../../../../domain/store/store.domain.js'
import { MenuCreateOutput } from './output.js'
import type { MenuCreateInput } from './input.js'
import type { MenuCreateRepository } from './repository.js'

export class MenuCreateUseCase {
	constructor(private readonly repository: MenuCreateRepository) {}

	async execute(store: Store, input: MenuCreateInput): Promise<MenuCreateOutput> {
		const menu = Menu.create(store.id, input)
		await this.repository.insert(menu)
		return new MenuCreateOutput(menu)
	}
}
