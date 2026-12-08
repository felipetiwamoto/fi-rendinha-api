import type { Category } from '../../../../domain/category/category.domain.js'

/** Mesmo formato de Category no front. */
export class CategoryUpdateOutput {
	readonly id: string
	readonly name: string

	constructor(category: Category) {
		this.id = category.id
		this.name = category.name
	}
}
