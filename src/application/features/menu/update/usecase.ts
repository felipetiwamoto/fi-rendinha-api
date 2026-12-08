import type { Store } from '../../../../domain/store/store.domain.js'
import { NotFoundError } from '../../../errors.js'
import type { MenuUpdateInput } from './input.js'
import { MenuUpdateOutput } from './output.js'
import type { MenuUpdateRepository } from './repository.js'

export class MenuUpdateUseCase {
	constructor(private readonly repository: MenuUpdateRepository) {}

	async execute(store: Store, input: MenuUpdateInput): Promise<MenuUpdateOutput> {
		const menu = await this.repository.findByID(store.id, input.id)
		if (!menu) throw new NotFoundError('Cardápio não encontrado.')
		menu.update(input)
		await this.repository.update(menu)
		return new MenuUpdateOutput(menu)
	}
}
