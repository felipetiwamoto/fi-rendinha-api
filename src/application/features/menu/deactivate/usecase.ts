import type { Store } from '../../../../domain/store/store.domain.js'
import { NotFoundError } from '../../../errors.js'
import type { MenuDeactivateInput } from './input.js'
import { MenuDeactivateOutput } from './output.js'
import type { MenuDeactivateRepository } from './repository.js'

export class MenuDeactivateUseCase {
	constructor(private readonly repository: MenuDeactivateRepository) {}

	async execute(store: Store, input: MenuDeactivateInput): Promise<MenuDeactivateOutput> {
		const menu = await this.repository.findByID(store.id, input.id)
		if (!menu) throw new NotFoundError('Cardápio não encontrado.')
		menu.deactivate()
		await this.repository.deactivate(menu)
		return new MenuDeactivateOutput(menu)
	}
}
