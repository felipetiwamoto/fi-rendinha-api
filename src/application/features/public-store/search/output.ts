import type { Store } from '../../../../domain/store/store.domain.js'

/** O mínimo para o cliente reconhecer a loja e abrir a página dela. */
export class PublicStoreSearchOutput {
	readonly name: string
	readonly publicSlug: string
	readonly district: string | null
	readonly city: string | null

	constructor(store: Store) {
		this.name = store.name
		this.publicSlug = store.publicSlug
		this.district = store.address?.district || null
		this.city = store.address?.city || null
	}
}
