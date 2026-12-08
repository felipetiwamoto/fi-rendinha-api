import type { Store } from '../../../../domain/store/store.domain.js'
import { NotFoundError, ValidationError } from '../../../errors.js'
import type { MenuAddProductsInput } from './input.js'
import { MenuAddProductsOutput } from './output.js'
import type { MenuAddProductsRepository } from './repository.js'

export class MenuAddProductsUseCase {
	constructor(private readonly repository: MenuAddProductsRepository) {}

	async execute(store: Store, input: MenuAddProductsInput): Promise<MenuAddProductsOutput> {
		const menu = await this.repository.findByID(store.id, input.id)
		if (!menu) throw new NotFoundError('Cardápio não encontrado.')
		const owned = await this.repository.countOwnedProducts(store.id, input.productIDs)
		if (owned !== input.productIDs.length)
			throw new ValidationError('Um dos produtos escolhidos não existe mais. Recarregue a página.')

		const added = menu.addProducts(input.productIDs)
		await this.repository.link(menu.id, added)
		return new MenuAddProductsOutput(menu)
	}
}
