import { randomUUID } from 'node:crypto'

export type ServiceProps = {
	id: string
	name: string
	description: string
	priceCents: number
	durationMinutes: number
	active: boolean
	storeID: string
}

export type ServiceDetails = {
	name: string
	description: string
	priceCents: number
	durationMinutes: number
	active: boolean
}

/** Algo que a loja atende com hora marcada (aula, degustação, corte). */
export class Service {
	private constructor(private readonly props: ServiceProps) {}

	static create(storeID: string, details: ServiceDetails): Service {
		return new Service({ id: randomUUID(), ...details, storeID })
	}

	static restore(props: ServiceProps): Service {
		// o MySQL devolve BOOLEAN como 0/1
		return new Service({ ...props, active: Boolean(props.active) })
	}

	get id(): ServiceProps['id'] {
		return this.props.id
	}
	get name(): ServiceProps['name'] {
		return this.props.name
	}
	get description(): ServiceProps['description'] {
		return this.props.description
	}
	get priceCents(): ServiceProps['priceCents'] {
		return this.props.priceCents
	}
	get durationMinutes(): ServiceProps['durationMinutes'] {
		return this.props.durationMinutes
	}
	get active(): ServiceProps['active'] {
		return this.props.active
	}
	get storeID(): ServiceProps['storeID'] {
		return this.props.storeID
	}

	update(details: ServiceDetails): void {
		Object.assign(this.props, details)
	}

	toJSON(): ServiceProps {
		return { ...this.props }
	}
}
