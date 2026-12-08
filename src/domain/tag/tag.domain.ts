import { randomUUID } from 'node:crypto'

export type TagProps = {
	id: string
	name: string
	storeID: string
}

/** Marca de produto (ex.: Vegano, Sem glúten). Apagar só desfaz o vínculo; o produto continua existindo. */
export class Tag {
	private constructor(private readonly props: TagProps) {}

	static create(storeID: string, name: string): Tag {
		return new Tag({ id: randomUUID(), name, storeID })
	}

	static restore(props: TagProps): Tag {
		return new Tag({ ...props })
	}

	get id(): TagProps['id'] {
		return this.props.id
	}
	get name(): TagProps['name'] {
		return this.props.name
	}
	get storeID(): TagProps['storeID'] {
		return this.props.storeID
	}

	rename(name: string): void {
		this.props.name = name
	}

	toJSON(): TagProps {
		return { ...this.props }
	}
}
