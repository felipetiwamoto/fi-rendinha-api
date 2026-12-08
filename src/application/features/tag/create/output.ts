import type { Tag } from '../../../../domain/tag/tag.domain.js'

/** Mesmo formato de Tag no front. */
export class TagCreateOutput {
	readonly id: string
	readonly name: string

	constructor(tag: Tag) {
		this.id = tag.id
		this.name = tag.name
	}
}
