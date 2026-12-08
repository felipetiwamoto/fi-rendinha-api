import type { Store } from '../../../../domain/store/store.domain.js'
import { NotFoundError } from '../../../errors.js'
import type { MenuActivateInput } from './input.js'
import { MenuActivateOutput } from './output.js'
import type { MenuActivateRepository } from './repository.js'

export class MenuActivateUseCase {
	constructor(private readonly repository: MenuActivateRepository) {}

	async execute(store: Store, input: MenuActivateInput): Promise<MenuActivateOutput> {
		const menu = await this.repository.findByID(store.id, input.id)
		if (!menu) throw new NotFoundError('Cardápio não encontrado.')
		menu.activate()
		await this.repository.activate(menu)
		return new MenuActivateOutput(menu)
	}
}
