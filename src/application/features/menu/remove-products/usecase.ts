import type { Store } from '../../../../domain/store/store.domain.js'
import { NotFoundError } from '../../../errors.js'
import type { MenuRemoveProductsInput } from './input.js'
import { MenuRemoveProductsOutput } from './output.js'
import type { MenuRemoveProductsRepository } from './repository.js'

export class MenuRemoveProductsUseCase {
	constructor(private readonly repository: MenuRemoveProductsRepository) {}

	async execute(store: Store, input: MenuRemoveProductsInput): Promise<MenuRemoveProductsOutput> {
		const menu = await this.repository.findByID(store.id, input.id)
		if (!menu) throw new NotFoundError('Cardápio não encontrado.')
		menu.removeProducts(input.productIDs)
		await this.repository.unlink(menu.id, input.productIDs)
		return new MenuRemoveProductsOutput(menu)
	}
}
