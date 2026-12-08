import type { CustomerProfile } from '../../../../domain/customer-profile/customer-profile.domain.js'
import type { DeliveryAddress } from '../../../../domain/delivery-address/delivery-address.domain.js'

/** Mesmo formato de CustomerProfile no front. */
export class CustomerProfileUpdateOutput {
	readonly name: string
	readonly phone: string
	readonly address: DeliveryAddress | null

	constructor(profile: CustomerProfile) {
		this.name = profile.name
		this.phone = profile.phone
		this.address = profile.address
	}
}
