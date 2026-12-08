import type { DeliveryAddress } from '../../../../domain/delivery-address/delivery-address.domain.js'
import type { GeoPoint } from '../../../../domain/delivery-fee/delivery-fee.domain.js'
import type { Store, StorePageCopy } from '../../../../domain/store/store.domain.js'

/** Dados da loja: mesmo formato de StoreProfile no front. */
export class StoreUpdateServicesPageOutput {
	readonly id: string
	/** Parte editável do link, tirada do nome. */
	readonly slug: string
	/** Código fixo no fim do link. */
	readonly code: string
	/** O que vai na URL e no QR code: slug + "-" + code. */
	readonly publicSlug: string
	readonly name: string
	readonly phone: string
	readonly address: DeliveryAddress | null
	readonly timezone: string
	readonly location: GeoPoint | null
	readonly menuPage: StorePageCopy
	readonly servicesPage: StorePageCopy

	constructor(store: Store) {
		this.id = store.id
		this.slug = store.slug
		this.code = store.code
		this.publicSlug = store.publicSlug
		this.name = store.name
		this.phone = store.phone
		this.address = store.address
		this.timezone = store.timezone
		this.location = store.location
		this.menuPage = store.menuPage
		this.servicesPage = store.servicesPage
	}
}
