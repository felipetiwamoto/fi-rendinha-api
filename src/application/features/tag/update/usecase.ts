import type { Store } from '../../../../domain/store/store.domain.js'
import { ConflictError, NotFoundError } from '../../../errors.js'
import { TagUpdateOutput } from './output.js'
import type { TagUpdateInput } from './input.js'
import type { TagUpdateRepository } from './repository.js'

export class TagUpdateUseCase {
	constructor(private readonly repository: TagUpdateRepository) {}

	async execute(store: Store, input: TagUpdateInput): Promise<TagUpdateOutput> {
		const tag = await this.repository.findByID(store.id, input.id)
		if (!tag) throw new NotFoundError('Tag não encontrada.')
		if (await this.repository.isNameTaken(store.id, input.name, tag.id))
			throw new ConflictError('Já existe uma tag com esse nome.')

		tag.rename(input.name)
		await this.repository.update(tag)
		return new TagUpdateOutput(tag)
	}
}
