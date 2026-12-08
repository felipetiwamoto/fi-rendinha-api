import type { Store } from '../../../../domain/store/store.domain.js'
import { NotFoundError } from '../../../errors.js'
import type { MenuGetInput } from './input.js'
import { MenuGetOutput } from './output.js'
import type { MenuGetRepository } from './repository.js'

export class MenuGetUseCase {
	constructor(private readonly repository: MenuGetRepository) {}

	async execute(store: Store, input: MenuGetInput): Promise<MenuGetOutput> {
		const menu = await this.repository.findByID(store.id, input.id)
		if (!menu) throw new NotFoundError('Cardápio não encontrado.')
		return new MenuGetOutput(menu)
	}
}
