import { randomUUID } from 'node:crypto'
import { DomainError } from '../domain.error.js'

export type MenuProps = {
	id: string
	name: string
	description: string
	/** Só um cardápio ativo por loja: é ele que define o que aparece na página pública. */
	active: boolean
	storeID: string
	productIDs: string[]
}

export type MenuDetails = {
	name: string
	description: string
}

export class Menu {
	private constructor(private readonly props: MenuProps) {}

	/** Nasce inativo e vazio: a loja monta antes de publicar. */
	static create(storeID: string, details: MenuDetails): Menu {
		return new Menu({ id: randomUUID(), ...details, active: false, storeID, productIDs: [] })
	}

	static restore(props: MenuProps): Menu {
		// o MySQL devolve BOOLEAN como 0/1
		return new Menu({ ...props, active: Boolean(props.active), productIDs: [...props.productIDs] })
	}

	get id(): MenuProps['id'] {
		return this.props.id
	}
	get name(): MenuProps['name'] {
		return this.props.name
	}
	get description(): MenuProps['description'] {
		return this.props.description
	}
	get active(): MenuProps['active'] {
		return this.props.active
	}
	get storeID(): MenuProps['storeID'] {
		return this.props.storeID
	}
	get productIDs(): MenuProps['productIDs'] {
		return this.props.productIDs
	}

	update(details: MenuDetails): void {
		this.props.name = details.name
		this.props.description = details.description
	}

	/** Os outros cardápios da loja são desativados pelo repository, na mesma transação. */
	activate(): void {
		this.props.active = true
	}

	deactivate(): void {
		this.props.active = false
	}

	assertRemovable(): void {
		if (this.props.active) throw new DomainError('Ative outro cardápio antes de remover o cardápio ativo.')
	}

	/** Devolve só os ids que ainda não estavam no cardápio. */
	addProducts(productIDs: string[]): string[] {
		const added = [...new Set(productIDs)].filter((id) => !this.props.productIDs.includes(id))
		this.props.productIDs.push(...added)
		return added
	}

	removeProducts(productIDs: string[]): void {
		this.props.productIDs = this.props.productIDs.filter((id) => !productIDs.includes(id))
	}

	toJSON(): MenuProps {
		return { ...this.props, productIDs: [...this.props.productIDs] }
	}
}
