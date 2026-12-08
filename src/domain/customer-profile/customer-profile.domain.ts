import type { DeliveryAddress } from '../delivery-address/delivery-address.domain.js'

export type CustomerProfileProps = {
	/** Conta de cliente na SN Auth. */
	authUserID: string
	name: string
	/** Só dígitos com DDD; vazio até o primeiro pedido. */
	phone: string
	addressPostalCode: string | null
	addressStreet: string | null
	addressNumber: string | null
	addressComplement: string | null
	addressDistrict: string | null
	addressCity: string | null
	addressState: string | null
	createdAt: Date
	updatedAt: Date | null
}

export type CustomerProfileChanges = {
	name: string
	phone: string
	address: DeliveryAddress | null
}

/**
 * A SN Auth guarda só nome, e-mail e senha. Telefone e endereço moram aqui, e o nome também:
 * é o que vai para os pedidos, e a SN Auth não tem rota para alterá-lo.
 */
export class CustomerProfile {
	private constructor(private readonly props: CustomerProfileProps) {}

	/** Primeiro acesso: nasce com o nome do cadastro da SN Auth. */
	static create(authUserID: string, name: string, now: Date = new Date()): CustomerProfile {
		return new CustomerProfile({
			authUserID,
			name: name.trim().slice(0, 50),
			phone: '',
			addressPostalCode: null,
			addressStreet: null,
			addressNumber: null,
			addressComplement: null,
			addressDistrict: null,
			addressCity: null,
			addressState: null,
			createdAt: now,
			updatedAt: null,
		})
	}

	static restore(props: CustomerProfileProps): CustomerProfile {
		return new CustomerProfile({ ...props })
	}

	get authUserID(): CustomerProfileProps['authUserID'] {
		return this.props.authUserID
	}
	get name(): CustomerProfileProps['name'] {
		return this.props.name
	}
	get phone(): CustomerProfileProps['phone'] {
		return this.props.phone
	}

	get address(): DeliveryAddress | null {
		if (this.props.addressPostalCode === null) return null

		return {
			postalCode: this.props.addressPostalCode,
			street: this.props.addressStreet ?? '',
			number: this.props.addressNumber ?? '',
			complement: this.props.addressComplement ?? '',
			district: this.props.addressDistrict ?? '',
			city: this.props.addressCity ?? '',
			state: this.props.addressState ?? '',
		}
	}

	update(changes: CustomerProfileChanges, now: Date = new Date()): void {
		this.props.name = changes.name
		this.props.phone = changes.phone
		this.setAddress(changes.address)
		this.props.updatedAt = now
	}

	/** Depois de um pedido: guarda o telefone e o endereço usados, para o próximo checkout já vir preenchido. */
	rememberCheckout(phone: string, address: DeliveryAddress | null, now: Date = new Date()): void {
		this.props.phone = phone
		if (address) this.setAddress(address)
		this.props.updatedAt = now
	}

	toJSON(): CustomerProfileProps {
		return { ...this.props }
	}

	private setAddress(address: DeliveryAddress | null): void {
		this.props.addressPostalCode = address?.postalCode ?? null
		this.props.addressStreet = address?.street ?? null
		this.props.addressNumber = address?.number ?? null
		this.props.addressComplement = address?.complement ?? null
		this.props.addressDistrict = address?.district ?? null
		this.props.addressCity = address?.city ?? null
		this.props.addressState = address?.state ?? null
	}
}
