import type { DeliveryAddress } from '../../../../domain/delivery-address/delivery-address.domain.js'
import type { Category } from '../../../../domain/category/category.domain.js'
import type { DeliveryPricing, GeoPoint } from '../../../../domain/delivery-fee/delivery-fee.domain.js'
import type { Fulfillment } from '../../../../domain/order/order.domain.js'
import type { Product } from '../../../../domain/product/product.domain.js'
import type { OpeningMode, WeeklySchedule } from '../../../../domain/schedule/schedule.domain.js'
import type { Store, StorePageCopy } from '../../../../domain/store/store.domain.js'
import type { Tag } from '../../../../domain/tag/tag.domain.js'

type ProfileOutput = {
	id: string
	slug: string
	code: string
	publicSlug: string
	name: string
	phone: string
	address: DeliveryAddress | null
	timezone: string
	location: GeoPoint | null
	menuPage: StorePageCopy
	servicesPage: StorePageCopy
}

type OpeningHoursOutput = {
	mode: OpeningMode
	schedule: WeeklySchedule
}

type NamedOutput = {
	id: string
	name: string
}

type ProductOutput = {
	id: string
	name: string
	description: string
	priceCents: number
	active: boolean
	categoryIds: string[]
	tagIds: string[]
}

type SectionOutput = {
	category: NamedOutput
	products: ProductOutput[]
}

export type PublicStoreContent = {
	activeMenuName: string | null
	/** Já só os produtos à venda: ativos e do cardápio ativo. */
	products: Product[]
	categories: Category[]
	tags: Tag[]
}

const toProductOutput = (product: Product): ProductOutput => ({
	id: product.id,
	name: product.name,
	description: product.description,
	priceCents: product.priceCents,
	active: product.active,
	categoryIds: product.categoryIDs,
	tagIds: product.tagIDs,
})

/** Mesmo formato de PublicStore no front: tudo que a página pública precisa. */
export class PublicStoreGetOutput {
	readonly profile: ProfileOutput
	readonly isOpen: boolean
	readonly openingHours: OpeningHoursOutput
	readonly fulfillments: Fulfillment[]
	readonly deliveryPricing: DeliveryPricing
	readonly activeMenuName: string | null
	readonly sections: SectionOutput[]
	/** Produtos do cardápio sem nenhuma categoria. */
	readonly uncategorized: ProductOutput[]
	readonly tags: NamedOutput[]
	readonly servicesEnabled: boolean

	constructor(store: Store, content: PublicStoreContent, now: Date) {
		this.profile = {
			id: store.id,
			slug: store.slug,
			code: store.code,
			publicSlug: store.publicSlug,
			name: store.name,
			phone: store.phone,
			address: store.address,
			timezone: store.timezone,
			location: store.location,
			menuPage: store.menuPage,
			servicesPage: store.servicesPage,
		}
		this.isOpen = store.isOpen(now)
		this.openingHours = { mode: store.openingMode, schedule: store.openingSchedule }
		this.fulfillments = store.enabledFulfillments
		this.deliveryPricing = store.fulfillmentSettings.deliveryPricing
		this.activeMenuName = content.activeMenuName
		// categorias sem produto à venda não aparecem
		this.sections = content.categories
			.map((category) => ({
				category: { id: category.id, name: category.name },
				products: content.products
					.filter((product) => product.categoryIDs.includes(category.id))
					.map(toProductOutput),
			}))
			.filter((section) => section.products.length > 0)
		this.uncategorized = content.products.filter((product) => product.categoryIDs.length === 0).map(toProductOutput)
		this.tags = content.tags.map((tag) => ({ id: tag.id, name: tag.name }))
		this.servicesEnabled = store.serviceSettings.enabled
	}
}
