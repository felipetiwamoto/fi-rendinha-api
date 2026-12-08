import { Tag } from '../../../../domain/tag/tag.domain.js'
import type { Store } from '../../../../domain/store/store.domain.js'
import { ConflictError } from '../../../errors.js'
import { TagCreateOutput } from './output.js'
import type { TagCreateInput } from './input.js'
import type { TagCreateRepository } from './repository.js'

export class TagCreateUseCase {
	constructor(private readonly repository: TagCreateRepository) {}

	async execute(store: Store, input: TagCreateInput): Promise<TagCreateOutput> {
		if (await this.repository.isNameTaken(store.id, input.name))
			throw new ConflictError('Já existe uma tag com esse nome.')

		const tag = Tag.create(store.id, input.name)
		await this.repository.insert(tag)
		return new TagCreateOutput(tag)
	}
}
