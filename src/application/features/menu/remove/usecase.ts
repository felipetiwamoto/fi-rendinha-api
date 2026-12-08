import type { Store } from '../../../../domain/store/store.domain.js'
import { NotFoundError } from '../../../errors.js'
import type { MenuRemoveInput } from './input.js'
import type { MenuRemoveRepository } from './repository.js'

export class MenuRemoveUseCase {
	constructor(private readonly repository: MenuRemoveRepository) {}

	async execute(store: Store, input: MenuRemoveInput): Promise<void> {
		const menu = await this.repository.findByID(store.id, input.id)
		if (!menu) throw new NotFoundError('Cardápio não encontrado.')
		menu.assertRemovable()
		await this.repository.delete(menu.id)
	}
}
