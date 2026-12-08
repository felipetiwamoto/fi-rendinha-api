import type { Store } from '../../../../domain/store/store.domain.js'
import { TagListOutput } from './output.js'
import type { TagListRepository } from './repository.js'

export class TagListUseCase {
	constructor(private readonly repository: TagListRepository) {}

	async execute(store: Store): Promise<TagListOutput[]> {
		const tags = await this.repository.findAll(store.id)
		return tags.map((tag) => new TagListOutput(tag))
	}
}
