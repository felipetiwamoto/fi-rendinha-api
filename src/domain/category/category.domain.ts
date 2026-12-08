import { randomUUID } from 'node:crypto'

export type CategoryProps = {
	id: string
	name: string
	storeID: string
}

/** Agrupa produtos na página pública. Apagar só desfaz o vínculo; o produto continua existindo. */
export class Category {
	private constructor(private readonly props: CategoryProps) {}

	static create(storeID: string, name: string): Category {
		return new Category({ id: randomUUID(), name, storeID })
	}

	static restore(props: CategoryProps): Category {
		return new Category({ ...props })
	}

	get id(): CategoryProps['id'] {
		return this.props.id
	}
	get name(): CategoryProps['name'] {
		return this.props.name
	}
	get storeID(): CategoryProps['storeID'] {
		return this.props.storeID
	}

	rename(name: string): void {
		this.props.name = name
	}

	toJSON(): CategoryProps {
		return { ...this.props }
	}
}
