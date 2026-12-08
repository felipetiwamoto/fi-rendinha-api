import type { Product } from '../../../../domain/product/product.domain.js'

/** Mesmo formato de Product no front. */
export class ProductUpdateOutput {
	readonly id: string
	readonly name: string
	readonly description: string
	readonly priceCents: number
	readonly active: boolean
	readonly categoryIds: string[]
	readonly tagIds: string[]

	constructor(product: Product) {
		this.id = product.id
		this.name = product.name
		this.description = product.description
		this.priceCents = product.priceCents
		this.active = product.active
		this.categoryIds = product.categoryIDs
		this.tagIds = product.tagIDs
	}
}
