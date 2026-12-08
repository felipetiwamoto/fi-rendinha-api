import { Tag, type TagProps } from '../../../../domain/tag/tag.domain.js'
import type { DatabasePort } from '../../../ports/database.port.js'

export class TagListRepository {
	constructor(private readonly database: DatabasePort) {}

	async findAll(storeID: string): Promise<Tag[]> {
		const rows = await this.database.query<TagProps>(
			'SELECT id, name, storeID FROM `Tag` WHERE storeID = :storeID ORDER BY name',
			{ storeID },
		)
		return rows.map((row) => Tag.restore(row))
	}
}
