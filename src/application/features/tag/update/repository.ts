import { Tag, type TagProps } from '../../../../domain/tag/tag.domain.js'
import type { DatabasePort } from '../../../ports/database.port.js'

type CountRow = {
	total: number | bigint
}

export class TagUpdateRepository {
	constructor(private readonly database: DatabasePort) {}

	async findByID(storeID: string, id: string): Promise<Tag | null> {
		const [row] = await this.database.query<TagProps>(
			'SELECT id, name, storeID FROM `Tag` WHERE id = :id AND storeID = :storeID',
			{ id, storeID },
		)
		return row ? Tag.restore(row) : null
	}

	/** Nome repetido em outra tag da mesma loja (o MySQL já compara sem diferenciar maiúsculas). */
	async isNameTaken(storeID: string, name: string, exceptID: string): Promise<boolean> {
		const [row] = await this.database.query<CountRow>(
			'SELECT COUNT(*) AS total FROM `Tag` WHERE storeID = :storeID AND name = :name AND id <> :exceptID',
			{ storeID, name, exceptID },
		)
		return Number(row?.total ?? 0) > 0
	}

	async update(tag: Tag): Promise<void> {
		await this.database.execute('UPDATE `Tag` SET name = :name WHERE id = :id', tag.toJSON())
	}
}
