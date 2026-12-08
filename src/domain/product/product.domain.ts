import { randomUUID } from 'node:crypto'

export type ProductProps = {
	id: string
	name: string
	description: string
	priceCents: number
	active: boolean
	createdAt: Date
	updatedAt: Date | null
	storeID: string
	categoryIDs: string[]
	tagIDs: string[]
}

export type ProductDetails = {
	name: string
	description: string
	priceCents: number
	active: boolean
	categoryIDs: string[]
	tagIDs: string[]
}

export class Product {
	private constructor(private readonly props: ProductProps) {}

	static create(storeID: string, details: ProductDetails, now: Date = new Date()): Product {
		return new Product({ id: randomUUID(), ...details, createdAt: now, updatedAt: null, storeID })
	}

	static restore(props: ProductProps): Product {
		// o MySQL devolve BOOLEAN como 0/1
		return new Product({
			...props,
			active: Boolean(props.active),
			categoryIDs: [...props.categoryIDs],
			tagIDs: [...props.tagIDs],
		})
	}

	get id(): ProductProps['id'] {
		return this.props.id
	}
	get name(): ProductProps['name'] {
		return this.props.name
	}
	get description(): ProductProps['description'] {
		return this.props.description
	}
	get priceCents(): ProductProps['priceCents'] {
		return this.props.priceCents
	}
	get active(): ProductProps['active'] {
		return this.props.active
	}
	get storeID(): ProductProps['storeID'] {
		return this.props.storeID
	}
	get categoryIDs(): ProductProps['categoryIDs'] {
		return this.props.categoryIDs
	}
	get tagIDs(): ProductProps['tagIDs'] {
		return this.props.tagIDs
	}

	update(details: ProductDetails, now: Date = new Date()): void {
		Object.assign(this.props, details, { updatedAt: now })
	}

	toJSON(): ProductProps {
		return { ...this.props, categoryIDs: [...this.props.categoryIDs], tagIDs: [...this.props.tagIDs] }
	}
}
